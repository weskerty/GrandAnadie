// Fort Tryon Park, The Met Cloisters. Local metres from BIN 1064383.
// The open route links a reconstructed Postern stair, Cuxa and both garden terraces.
;(()=>{
 const {sin,cos,PI,min,max,abs,hypot,atan2,sqrt}=Math,TAU=2*PI,S=[-1,1]
 const upper=5.68,lower=.85,portal=3.06,roofTile=0x94523f,raw=0x958776,light=0xb7a78e,stone=0xa39480
 const dark=0x655c52,pink=0xb78170,blush=0xc59379,rose=0x97685a,white=0xd2c5a9,slate=0x39423c,iron=0x252625,black=0x191d1c
 const rect=(x,u,z,v)=>[[x,z],[u,z],[u,v],[x,v]]
 const disk=(x,z,r,n=16)=>Array.from({length:n},(_,j)=>[x+r*sin(TAU*j/n),z+r*cos(TAU*j/n)])
 const extension=()=>window.CloisterWorks&&window.CloisterGallery
 const walls=[
   rect(3.76,17.69,-31.65,-20.06),rect(3.72,29.18,-20.82,-19.74),rect(32.07,33,-41.86,-10.39),
   rect(28.32,29.12,-41.66,-18.17),rect(16.91,32.96,-12.11,-10.34),rect(16.92,17.82,-19.99,-17.17),
   rect(16.85,17.43,-12.4,-6.47),rect(1.35,4.15,-10.49,.33),
   rect(-18.35,4.83,44.41,45.11),rect(-22.06,-18.36,33.76,45.11),rect(4.45,19.29,44.73,46.21),
   rect(18.65,19.35,27.12,46.2),rect(-1.28,5.04,33.01,44.96),
   rect(28.1,32.3,8.29,8.9),rect(31.79,32.59,-10.53,8.68),
   disk(-8.12,2.07,1.16),disk(10.38,36.27,.684)
 ]
 // Preserve the older stand-alone shell for builds without the gallery
 // extension. New room walls have a separate head-height aware test.
 const closed=[
   rect(-20.04,4.02,-36.68,-10.07),disk(-1.58,-40.76,5.28),rect(-6.89,3.88,-41.4,-33.1),
   rect(-28.79,-17.52,-20.04,17.98),disk(-28.63,-14.37,4.1),rect(-19.54,4.11,-10.22,-8.62),
   rect(16.89,17.49,-3.35,7.37),rect(1.35,4.15,3.83,19.96),
   rect(-18.07,-9.79,12.42,27.36),rect(-6.12,1.69,12.42,27.36),
   rect(-18.77,-17.26,16.67,30.45),rect(-27.69,-18.21,17.98,30.71),disk(-22.941,30.49,4.67,8),
   rect(17.25,20.29,7.24,16.77),rect(4.15,19.26,16.77,27.47),rect(-.74,4.91,18.24,27.44),
   rect(1.18,4.4,7.21,16.74),rect(16.87,17.78,7.29,16.76),
   rect(7.098,17.139,-10.702,-10.162),rect(-17.48,1.37,-10.03,-8.68)
 ]
 const open=[
   rect(16.89,17.49,-3.35,-2.965),rect(16.89,17.49,-.47,7.37),
   rect(1.35,4.15,3.83,12.45),rect(1.18,4.4,7.21,12.437),
   [[-25.471,-26.21],[-25.597,-53.701],[-10.151,-70.101],[13.655,-70.101],[29.219,-41.873],
    [29.219,-20.683],[17.311,-20.683],[17.311,-31.631],[4.109,-31.631],[4.117,-41.074],
    [3.29,-43.781],[1.31,-45.649],[-1.59,-46.064],[-4.448,-45.737],[-6.417,-43.407],
    [-6.934,-41.131],[-6.934,-36.583],[-19.974,-36.583],[-19.983,-26.21]]
 ]
 const clamp=t=>min(1,max(0,t))
 // Short level landings separate each stair run. Interpolate tread heights
 // in first person to avoid a jerking camera.
 walls.push(rect(16.54,17.18,-19.93,-17.14),rect(16.54,17.191,-13.37,-10.02),rect(10.319,17.34,-6.832,-6.463),rect(10.319,17.34,-3.356,-2.99),rect(17.32,20.59,8.286,8.9))
 let postBase=-4.48,approachBase=.06
 const turnHeight=()=>postBase+(upper-postBase)*2/3
 function post(z){
    return postBase+(turnHeight()-postBase)*.25*(clamp((z+39.4)/3.62)+clamp((z+34.55)/3.62)+clamp((z+29.7)/3.62)+clamp((z+24.85)/3.62))
 }
 function turn(x){return turnHeight()+(upper-turnHeight())*.5*(clamp((28.551-x)/3.92)+clamp((23.27-x)/3.92))}
 function down(z){return upper-(upper-lower)*.5*(clamp((z-13.29)/5.739)+clamp((z-20.393)/5.744))}
 // Link both entry landings to the NYC Interior sidewalk. The two short
 // curved spurs are inferred. They do not replace the park's surveyed paths.
 const paths=[
    [[44.7,4.5,3.712],[44.7,2,2.65],[45.54,-.05,2.09],[47.5,-1.38,1.77],[50.1,-1.97,1.66],[54,-1.12,1.61],[58.6,.06,1.51],[62.95,1.02,1.34]],
    [[30.595,-47.99,1.51],[30.595,-49.21,1.51],[31.17,-50.46,1.5],[32.39,-51.36,1.48],[34.52,-51.69,1.45],[37.43,-51.11,1.44],[40.3,-50.03,1.424],[44.64,-47.56,1.384],[47.97,-44.71,1.37],[50.91,-41.91,1.37],[53.99,-40.49,1.31]]
 ]
 const links=paths.map(route=>route.map(([x,z,r],i)=>{
    const [u,v]=route[max(i-1,0)],[a,b]=route[min(i+1,route.length-1)]
    const d=hypot(a-u,b-v)
    return [x,z,(v-b)*r/d,(a-u)*r/d]
 }))
 // Follow the two actual open-ended paving strips for walking. The wider
 // capsules used by planting masks also project beyond the last stone.
 const linkOutline=links.map(path=>[
    ...path.map(([x,z,u,v])=>[x+u,z+v]),
    ...path.slice().reverse().map(([x,z,u,v])=>[x-u,z-v])
 ])
 function pathPoint(x,z,pad=0){
    if(x<27||x>64+pad||z< -54-pad||z>4.501+pad||z> -36+pad&&z< -5-pad)return false
    if(!pad)return CityGeo.contains(linkOutline[z< -30?1:0],x,z)
    for(const route of paths)for(let i=1;i<route.length;i++){
       const [u,v,r]=route[i-1],[a,b,s]=route[i],dx=a-u,dz=b-v
       const t=clamp(((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz))
       if((x-u-t*dx)**2+(z-v-t*dz)**2<(r+t*(s-r)+pad)**2)return true
    }
    return false
 }
 function linkGrade(x,z){
    // Taper back to the original stone at both landings and meet the
    // sidewalk at its own cross slope. The grade follows the park DEM.
    const d=z< -30?max(0,(-z-47.99)*.37,(x-32)*.38):max(0,(4.5-z)*.42)
    return groundAt(x,z)+.036+.014*clamp(d)
 }
 // Official west-side park trail, NYC Parks vjbm-hsyr. Add a short
 // stone belvedere on its river side, outside the Corbin Drive carriageway.
 const west=[[-66.5,-14.7],[-65.4,-9.1],[-64.9,-6.2],[-64.5,-1.9],[-64.3,3.8],[-63.9,9.9],[-62.6,30.8],[-61.9,45],[-60.9,54],[-58.8,64.3],[-56.2,73]]
 function trail(z){
    for(let i=1;i<west.length;i++){
      const [X,Z]=west[i],[x,t]=west[i-1]
      if(z>=t&&z<=Z)return x+(X-x)*(z-t)/(Z-t)
    }
    return -64
 }
 const curve=z=>clamp((9.5-abs(z-24))/4.9)
 const lip=z=>2.39+3.512*curve(z)
 function overlook(u,z){
    const t=clamp((u-1.38)*.82),x=trail(z)-u
    const h=groundAt(trail(z)-1.38,z)
    return [x,h+.013+.068*t,z]
 }
 function parapet(x,z){return z> -14.7&&z<72.9&&abs(trail(z)-lip(z)-x)<.271}
 function walk(x,z,y){
    const g=extension()?.walk(x,z,y)
    if(g!=null)return g
    if(x< -52&&z>=-14.7&&z<=73){
       const u=trail(z)-x
       if(u>=1.38&&u<lip(z))return overlook(u,z)[1]
    }
    if((z< -47.99||z<4.5&&z> -7||z<-36&&x>32.35)&&pathPoint(x,z))return linkGrade(x,z)
    if(x>=29.07&&x<=32.116&&z>=-47.99&&z<=-12.08){
       if(z< -41.88)return entranceGround(x,z)
       return z< -20?post(z):turnHeight()
    }
    if(x>=17.04&&x<=29.1&&z>=-19.77&&z<=-12.09)return turn(x)
    if(x>=17.32&&x<31.98&&z>=-10.47&&z<=8.79)return portal
    const [ru,rt]=rampCoord(x,z)
    if(abs(ru)<3.71&&rt>=0&&rt<=entryLength)return ramp(ru,rt)[1]
    if(x>10&&x<17.32&&z>=-6.75&&z<=-3.07)return upper-(upper-portal)*clamp((x-10.37)/6.16)
    if(x>=3.48&&x<17.18&&z>=-19.82&&z<=16.86)return upper
    if(x>=-17.66&&x<4.04&&z>=-8.68&&z<=12.49)return upper
    if(x> -9.95&&x< -6.03&&z>12.41&&z<=27.67)return down(z)
    if(x>=-18.52&&x<=18.91&&z>=27.35&&z<44.88)return lower
    return null
 }
 function entranceGround(x,z){
   const t=clamp((z+47.99)/6.11)
   return (groundAt(x,-47.99)+.048)*(1-t)+postBase*t
 }
 // Keep every entrance on a bay rather than on a pier.
 for(let i=0;i<=7;i++)for(let s of S){
    const u=i/7-.5
    walls.push(disk(-8.12+s*6.18,2.07+14.36*u,.198,6))
    if(i&&i<7)walls.push(disk(-8.12+12.36*u,2.07+s*7.18,.198,6))
 }
 for(let i=0;i<=6;i++)walls.push(disk(-9.38+(i/6-.5)*15.36,32.06,.188,6))
 for(let i=0;i<=5;i++)walls.push(disk(10.38+(i/5-.5)*11.32,32.06,.2,6))
 walls.push(rect(-17.383,-16.821,32.057,44.38),rect(15.84,16.326,32,42.288),rect(4.991,16.036,42.031,42.503))
 closed.push([[-25.471,-26.21],[-25.597,-53.701],[-10.151,-70.101],[13.655,-70.101],[29.219,-41.873],[29.219,-20.683],[17.311,-20.683],[17.311,-30.805],[-19.81,-30.805],[-19.81,-26.21]])
 for(let s of S)for(let t of S)walls.push(disk(-8.12+s*3.467,2.07+t*3.996,.153,6))
 for(let x of [-13.155,-4.503])walls.push(disk(x,41.201,.153,6))
 // Four central bays are open. The short runs beneath the remaining
 // columns are the sill walls of the covered walk, not invisible fences.
 for(const s of S)for(const t of S){
    const side=t<0?[-6.18,-.884]:[.884,6.18]
    const end=t<0?[-7.18,-1.027]:[1.027,7.18]
    walls.push(rect(-8.12+side[0],-8.12+side[1],2.07+s*7.18-.244,2.07+s*7.18+.244))
    walls.push(rect(-8.12+s*6.18-.244,-8.12+s*6.18+.244,2.07+end[0],2.07+end[1]))
 }
 for(const x of [5.687,15.204])closed.push(rect(x-.434,x+.434,7.212,9.391))
 const shared=new WeakMap()
 function palette(k){
   const key=k.shared||k
   if(shared.has(key))return shared.get(key)
   const T=k.T,r=k.rng(65531)
   function texture(w,h,repeat,draw,opts={}){
      const el=document.createElement('canvas');el.width=w;el.height=h
      draw(el.getContext('2d'),w,h)
      const map=new T.CanvasTexture(el)
      map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4;map.colorSpace=T.SRGBColorSpace
      if(repeat)map.repeat.set(1/repeat,1/repeat)
      return new T.MeshStandardMaterial({map,roughness:.84,...opts})
   }
   const dust=document.createElement('canvas')
   dust.width=157;dust.height=151
   const ctx=dust.getContext('2d',{willReadFrequently:true}),image=ctx.createImageData(157,151),pix=image.data
   for(let i=0;i<pix.length;i+=4){
     let v=r()<.5?255:0
     pix[i]=pix[i+1]=pix[i+2]=v;pix[i+3]=r()*126
   }
   ctx.putImageData(image,0,0)
   function weather(c,w,h,mag=22){
      c.save();c.globalAlpha=mag/90;c.fillStyle=c.createPattern(dust,'repeat')
      c.fillRect(0,0,w,h);c.restore()
   }
   function rubble(colors,n){
      return (c,w,h)=>{
         c.fillStyle='#6b655c';c.fillRect(0,0,w,h)
         const t=h/n
         for(let j=0;j<n;j++){
            let x=-r()*2.3*t
            while(x<w){
               const W=t*(1.23+2.28*r()),y=j*t
               c.fillStyle=colors[Math.floor(r()*colors.length)]
               c.fillRect(x+1.6,y+1.5,W-2.7,t-2.94)
               c.fillStyle='#f5efe23b';c.fillRect(x+2,y+1.5,W-3.8,2.18)
               c.fillRect(x+1.6,y+2,1.7,t-4)
               c.fillStyle='#2f241a30';c.fillRect(x+3,y+t-4,W-4,2.78)
               for(let m=0;m<10;m++){
                  c.fillStyle=m%2?'#342c2112':'#fffffe10'
                  c.fillRect(x+W*r(),y+t*r(),W*(.05+.35*r()),.48+t*r()*.18)
               }
               x+=W
            }
         }
         weather(c,w,h,29)
      }
   }
   const granite=texture(512,512,4.12,rubble(['#998f7d','#a49682','#8a8276','#ad9d85','#a99d89','#90887c','#a9a194','#a4978b'],14))
   const limestone=texture(384,384,3.84,rubble(['#c1ac8f','#bfac8c','#b6a485','#c8b69d','#c6b19a'],10))
   const paving=texture(384,384,2.237,rubble(['#8e8275','#a09486','#8f877c','#a39480','#9f9382'],10))
   const terracotta=texture(512,512,3.96,(c,w,h)=>{
      for(let j=0;j<11;j++)for(let i=0;i<21;i++){
         const x=i*w/21,y=j*h/11,a=w/21
         const gradient=c.createLinearGradient(x,0,x+a,0)
         gradient.addColorStop(0,'#5b3422')
         gradient.addColorStop(.19,'#935135')
         gradient.addColorStop(.57,['#ab613e','#b27551','#9b5d40','#aa6c4e','#ac684b'][Math.floor(r()*5)])
         gradient.addColorStop(.89,'#79432b')
         gradient.addColorStop(1,'#573226')
         c.fillStyle=gradient;c.fillRect(x,y,a+1,49)
         c.fillStyle='#3a221dc4';c.fillRect(x,y,a+1,2.8)
         c.fillStyle='#fec69a42';c.fillRect(x+3,y+3,a-6,2)
      }
      weather(c,w,h,17)
   })
   const banner=texture(128,512,0,c=>{
      c.fillStyle='#bc253d';c.fillRect(0,0,128,512)
      c.textAlign='center';c.fillStyle='#fff0d7';c.font='bold 52px Georgia'
      c.fillText('THE',64,155,105);c.fillText('MET',64,204,105)
      c.font='bold 16px Arial';c.fillText('CLOISTERS',64,237,106)
      c.fillRect(19,268,90,2)
   })
   const stained=texture(192,448,0,(c,w,h)=>{
      c.fillStyle='#192733';c.fillRect(0,0,w,h)
      for(let i=-1;i<10;i++)for(let j=-1;j<20;j++){
         const x=i*24+12*(j%2),y=j*24
         c.fillStyle=['#385466','#426070','#617172','#3b5861','#233446','#7d5942','#435b6b'][Math.floor(r()*7)]
         c.beginPath();c.moveTo(x,y-21);c.lineTo(x+10,y);c.lineTo(x,y+21);c.lineTo(x-10,y);c.fill()
      }
      for(let j=0;j<9;j++){c.fillStyle='#232728';c.fillRect(0,j*58,w,4)}
   },{roughness:.32})
   const fire=new T.MeshBasicMaterial({color:new T.Color(2.45,1.416,.521)})
   // Original cutouts for the espaliered fruit and herb beds. No third-party atlas.
   function foliage(flora){
      return texture(256,256,0,(c,w,h)=>{
         c.lineCap='round'
         for(let i=0;i<(flora?23:16);i++){
            const a=(r()-.5)*(flora?1.67:3.251),v=r()*.6+.37
            const x0=128+(r()-.5)*(flora?145:42),y0=flora?244:218
            const u1=x0+Math.sin(a)*v*(flora?52:114),v1=y0-Math.cos(a)*v*(flora?207:188)
            c.strokeStyle=flora?'#69783c':'#574426';c.lineWidth=flora?2.1:4.5
            c.beginPath();c.moveTo(x0,y0);c.lineTo(u1,v1);c.stroke()
            const n=flora?12:22
            for(let j=0;j<n;j++){
               const t=j/n,x=x0+(u1-x0)*t,y=y0+(v1-y0)*t
               const lean=a+(j%2?1:-1)*(.489+r()*.892)
               c.save();c.translate(x,y);c.rotate(lean)
               const s=.69+r()*.51
               c.scale(s,s)
               c.beginPath();c.moveTo(0,0)
               c.bezierCurveTo(13,-10,6,-21,0,-25)
               c.bezierCurveTo(-5,-20,-14,-9,0,0)
               c.fillStyle=['#4a612a','#60722b','#718436','#8f953e','#889433','#617331','#627439','#405d2d'][Math.floor(r()*8)]
               c.fill();c.fillStyle='#bdbe7159';c.fillRect(-.9,-18,1.8,18)
               c.restore()
            }
            if(flora){
               c.fillStyle=['#d9b47d','#ebd9a7','#cf614d','#d58460','#e0a39e'][i%5]
               for(let j=0;j<6;j++){
                  c.beginPath();c.arc(u1+sin(j*PI/3)*6,v1+cos(j*PI/3)*6,5,0,TAU);c.fill()
               }
               c.fillStyle='#d4a552';c.beginPath();c.arc(u1,v1,4,0,TAU);c.fill()
            }
         }
      },{side:T.DoubleSide,alphaTest:.46,roughness:.80})
   }
   const weaving=texture(256,384,0,(c,w,h)=>{
      c.fillStyle='#692f2e';c.fillRect(0,0,w,h)
      c.fillStyle='#23444a';c.fillRect(18,17,220,350)
      c.strokeStyle='#af9153';c.lineWidth=1.5
      c.strokeRect(5,5,246,374);c.strokeRect(16,16,224,352);c.strokeRect(27,27,202,330)
      function flower(x,y,r){
         c.save();c.translate(x,y)
         for(let j=0;j<6;j++){
            c.rotate(PI/3)
            c.beginPath();c.ellipse(r*.576,0,r*.424,r*.249,0,0,TAU);c.fill()
         }
         c.restore()
      }
      for(let j=0;j<19;j++)for(let s of S){
         c.fillStyle='#bd9d68';flower(128+s*117,23+j*19,5.122)
      }
      for(let j=0;j<17;j++)for(let i=0;i<10;i++){
         const u=39+i*19+(j%2)*8,v=38+j*19
         c.fillStyle=['#59663c','#a45742','#658270','#b59766'][Math.floor(r()*4)]
         flower(u,v,2.226+r()*5.438)
      }
      for(let y of [117,263]){
         c.save();c.translate(128,y);c.rotate(PI/4)
         for(let [a,m] of [[53,'#cfad6c'],[49,'#90442c'],[46,'#a88452'],[43,'#762e29']]){
            c.fillStyle=m;c.fillRect(-a,-a,2*a,2*a)
         }
         c.rotate(-PI/4);c.fillStyle='#b0984d';flower(0,0,44);c.fillStyle='#4d6b55';flower(0,0,30)
         c.fillStyle='#c4944e';flower(0,0,15)
         c.restore()
      }
      weather(c,w,h,24)
   })
   // Pink Languedoc marble. Sample cut faces in object space so veins
   // continue over the corners of voussoirs and turned rim mouldings.
   const values=new Uint8Array(128*128)
   for(let i=0;i<values.length;i++)values[i]=r()*256
   const grain=new T.DataTexture(values,128,128,T.RedFormat)
   grain.wrapS=grain.wrapT=T.RepeatWrapping
   grain.generateMipmaps=true;grain.minFilter=T.LinearMipmapLinearFilter;grain.magFilter=T.LinearFilter;grain.needsUpdate=true
   const marble=new T.MeshStandardMaterial({color:0xc79786,roughness:.69,side:T.DoubleSide})
   marble.onBeforeCompile=s=>{
      s.uniforms.clVeins={value:grain}
      s.vertexShader='varying vec3 clStone;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nclStone=position;')
      s.fragmentShader='varying vec3 clStone;uniform sampler2D clVeins;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
       vec2 uvCl=vec2(clStone.x-.43*clStone.z+.82*clStone.y,clStone.y+.19*clStone.x+.52*clStone.z);
       float stria=texture2D(clVeins,uvCl*.034).r;
       float pores=texture2D(clVeins,uvCl*1.67).r;
       float stone=texture2D(clVeins,uvCl*.157).r;
       float split=abs(.46-stria+.25*(stone-.5)+.1*(pores-.5));
       float vein=1.-smoothstep(.004,.047,split);
       float wash=.45*texture2D(clVeins,uvCl*.012).r+.35*stria+.2*stone;
       diffuseColor.rgb=mix(vec3(.24,.107,.085),vec3(.763,.551,.443),wash);
       diffuseColor.rgb*=.878+.26*pores;
       diffuseColor.rgb+=vec3(.147,.162,.153)*vein;
      `)
   }
   const water=new T.MeshStandardMaterial({color:0x507e6a,roughness:.16,metalness:.07})
   water.onBeforeCompile=s=>{
      s.uniforms.clTime=k.time||{value:0}
      s.fragmentShader='uniform float clTime;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
       vec2 pCl=vUv-.5;
       float dCl=length(pCl);
       float aCl=atan(pCl.y,pCl.x);
       float jet=6.28318*floor(aCl*1.2732+.5)/8.;
       float wave=length(pCl-.296*vec2(cos(jet),sin(jet)));
       float ring=sin(wave*176.-clTime*5.)*.65+sin(dCl*108.-clTime*4.)*.35;
       float sky=pow(1.-max(0.,dot(normal,normalize(vViewPosition))),2.);
       outgoingLight=mix(outgoingLight,vec3(.7,.75,.81),.023+.49*sky+.021*ring);
       outgoingLight+=vec3(.47,.62,.68)*smoothstep(.64,.972,ring)*(.29+.71*sky);
       outgoingLight*=1.-.47*smoothstep(.414,.525,dCl);
      #include <opaque_fragment>`)
   }
   // CylinderGeometry supplies uv even on untextured caps.
   water.defines={USE_UV:''}
   const caseGlass=new T.MeshStandardMaterial({color:0xa8bbb1,transparent:true,opacity:.122,depthWrite:false,side:T.DoubleSide,metalness:.22,roughness:.137})
   const out={caseGlass,marble,water,granite,limestone,paving,terracotta,banner,stained,fire,leaves:foliage(false),spray:foliage(true),weaving}
   shared.set(key,out)
   return out
 }

 const turnR=10.2,curveLength=turnR*PI,entryLength=14.71+curveLength+19
 let groundAt=()=>0
 function init(k,b){
    const y=k.height?k.height(b.x,b.z):0,C=cos(b.ry),S=sin(b.ry)
    groundAt=(x,z)=>k.height?k.height(b.x+C*x+S*z,b.z+C*z-S*x)-y:0
    postBase=max(groundAt(29.02,-39.355),groundAt(31.8,-39.355))+.28
    approachBase=groundAt(44.7,4.5)+.03
 }
 const ramp=(u,t)=>{
    let angle=clamp((t-14.71)/curveLength)*PI
    const x=34.5-(turnR-u)*cos(angle)
    const z=t<14.71?8.79+t:t>14.71+curveLength?4.5+entryLength-t:23.5+(turnR-u)*sin(angle)
    const fade=clamp((t-entryLength+11)/11)
    const base=portal+(approachBase-portal)*t/entryLength
    const y=max(base,groundAt(x,z)+.32)*(1-fade)+(groundAt(x,z)+.03)*fade
    return [x,y,z]
 }
 function rampCoord(x,z){
    if(z>=23.5)return [turnR-hypot(x-34.5,z-23.5),14.71+turnR*atan2(z-23.5,34.5-x)]
    return x<34.5?[x-24.3,z-8.79]:[44.7-x,entryLength+4.5-z]
 }
 // The source tree survey also contains courtyard and forecourt plantings.
 // Leave the roof, the stone approach and both stairs clear of generic trunks.
 const cx=-3568.5136664080537,cz=-16468.144053081967,cr=.237279498338595
 const cs=cos(cr),sn=sin(cr)
 function maskTree(X,Z){
    const dx=X-cx,dz=Z-cz
    if(abs(dx)>88||abs(dz)>89)return false
    const x=dx*cs-dz*sn,z=dx*sn+dz*cs
    if(x>-30&&x<34.8&&z>-49&&z<46.8)return true
    if(x>-26.8&&x<22&&z>-71&&z< -48)return true
    if(x< -52&&z>=-15.4&&z<=74){
       const u=trail(z)-x
       if(u> -2.31&&u<lip(z)+1.42+7.36*curve(z))return true
       if(u>10&&u<23&&abs(z-24.15)<6.1)return true
    }
    if(pathPoint(x,z,1.64))return true
    if(x<18||x>51||z<1||z>40)return false
    const [u,d]=rampCoord(x,z)
    return abs(u)<5.33&&d>=0&&d<=entryLength+2
 }
 function block(x,z,y){
    if(extension()){
       if(window.CloisterGallery.block(x,z,y))return true
       if(y>5.256){
         if(z> -10.702&&z< -10.162&&x>7.098&&x<17.139)return true
         if(z>7.212&&z<9.391&&(abs(x-5.687)<.434||abs(x-10.674)<.434))return true
       }
    }
    if(x< -52&&z>=-14.7&&z<=73){
      if(parapet(x,z))return true
      if(abs(2.339-trail(z)+x)<.32&&(abs(z-20.96)<.987||abs(z-26.91)<.987))return true
    }
    const [u,t]=rampCoord(x,z)
    if(z> -47.99&&z< -41.63&&abs(abs(30.6-x)-1.5)<.205)return true
    return t>0&&t<entryLength-.1&&abs(abs(u)-3.605)<.229
 }
 function build(k,b,lod=0){
    init(k,b)
    const {T,box,group,rod}=k,near=!lod,far=lod>=2,rand=k.rng(1487)
    const {marble,water,granite,limestone,paving,terracotta,banner,stained,fire,leaves,spray,weaving}=near?palette(k):{marble:pink,granite:0x968a77,limestone:0xc8b69b,paving:0x998e7a,terracotta:roofTile}
    const ma=new T.Matrix4(),mx=new T.Matrix4(),sc=new T.Vector3(),pl=new T.PlaneGeometry(),orbG=new T.SphereGeometry(1,6,4)
    function panel(x,y,z,w,h,col,ry=0,rx=0){
       k.add(pl,col,ma.makeRotationY(ry).multiply(mx.makeRotationX(rx)).scale(sc.set(w,h,1)).setPosition(x,y,z))
    }
    function orb(x,y,z,w,h,d,col){
       k.add(orbG,col,ma.makeScale(w,h,d).setPosition(x,y,z))
    }
    // The arcade has hundreds of small arch strips. Accumulate area normals
    // in one scratch geometry and let k.add copy its live span synchronously.
    const scratch=new T.BufferGeometry(),p0=new Float32Array(768),n0=new Float32Array(768),t0=new Float32Array(512),indices=new Uint16Array(768)
    scratch.setAttribute('position',new T.BufferAttribute(p0,3))
    scratch.setAttribute('normal',new T.BufferAttribute(n0,3))
    scratch.setAttribute('uv',new T.BufferAttribute(t0,2))
    scratch.setIndex(new T.BufferAttribute(indices,1))
    const ranges=new Map()
    function commit(m,n,j){
       n0.fill(0,0,n*3)
       for(let i=0;i<j;i+=3){
         const a=indices[i]*3,b=indices[i+1]*3,c=indices[i+2]*3
         const u=p0[b]-p0[a],v=p0[b+1]-p0[a+1],w=p0[b+2]-p0[a+2]
         const d=p0[c]-p0[a],e=p0[c+1]-p0[a+1],f=p0[c+2]-p0[a+2]
         const x=v*f-w*e,y=w*d-u*f,z=u*e-v*d
         n0[a]+=x;n0[a+1]+=y;n0[a+2]+=z
         n0[b]+=x;n0[b+1]+=y;n0[b+2]+=z
         n0[c]+=x;n0[c+1]+=y;n0[c+2]+=z
       }
       scratch.attributes.position.count=scratch.attributes.uv.count=scratch.attributes.normal.count=n
       if(!ranges.has(j))ranges.set(j,indices.subarray(0,j))
       scratch.index.array=ranges.get(j);scratch.index.count=j
       k.add(scratch,m)
    }
    function mesh(m,p,uv,idx){
       p0.set(p);t0.set(uv);indices.set(idx);commit(m,p.length/3,idx.length)
    }
    function strip(color,a,flip=false,du=1,dv=1,other=null){
       let q=0
       if(a.length>128)throw Error('Cloisters arch span too long')
       for(let i=0;i<a.length;i++){
          const u=i*du/(a.length-1),left=other?a[i]:a[i][0],right=other?other[i]:a[i][1],j=i*2
          p0.set(left,i*6);p0.set(right,i*6+3)
          t0[i*4]=u;t0[i*4+1]=0;t0[i*4+2]=u;t0[i*4+3]=dv
          if(i){
             indices[q++]=j-2;indices[q++]=flip?j:j-1;indices[q++]=flip?j-1:j
             indices[q++]=j;indices[q++]=flip?j+1:j-1;indices[q++]=flip?j-1:j+1
          }
       }
       commit(color,a.length*2,q)
    }
    function slab(x,u,z,v,y,m,base=-13){
       box((x+u)/2,(base+y)/2,(z+v)/2,u-x,y-base,v-z,m)
    }
    function base(x,u,z,v,y){
       slab(x,u,z,v,y-.08,granite,wing&&x>=3.624&&y===upper?y-.279:-13);slab(x,u,z,v,y,paving,y-.15)
    }
    function wall(x,y,z,w,h,d,m=granite){box(x,y+h*.5,z,w,h,d,m)}
    function cylinder(x,y,z,r,h,m,n=near?12:8){rod(x,y,z,x,y+h,z,r,m,n)}
    // Half-round and pointed arches in a vertical XY plane facing +Z.
    function arc(x,y,z,r,h,t,point=0,n=near?12:6){
       return Array.from({length:n+1},(_,i)=>{
          const a=PI*i/n,u=cos(a),v=sin(a)*(1-point*abs(u))
          return [x+u*(r+t),y+v*(h+t),z]
       })
    }
    function pair(m,a,b,reverse=false,U=1,V=1){strip(m,a,reverse,U,V,b)}
    function opening(x,z,base,w,spring,h,depth,point=0,frame=light,det=false){
       const r=w*.5,y=base+spring
       const pts=arc(x,y,z,r,h,0,point)
       const p=[x,y,z,...pts.flat()],uv=[.5,spring/(spring+h)],idx=[]
       for(let i=0;i<pts.length;i++){
         uv.push((pts[i][0]-x)/w+.5,(pts[i][1]-base)/(h+spring))
         if(i)idx.push(0,i,i+1)
       }
       mesh(near&&det?stained:slate,p,uv,idx)
       if(near&&det)panel(x,base+spring*.5,z,w,spring,stained)
       else panel(x,base+spring*.5,z,w,spring,black)
       const thickness=min(.241,w*.167)
       if(!near)return
       const outer=arc(x,y,z+depth,r,h,thickness,point)
       const inner=arc(x,y,z+depth,r,h,0,point)
       pair(frame,inner,outer)
       pair(dark,inner,pts,true)
       for(let s of S){
          box(x+s*(r+thickness*.5),base+spring*.5,z+depth*.5,thickness,spring,depth,frame)
          if(det)box(x+s*(r+thickness*.4),y,z+depth*.5,thickness*1.48,.133,depth+.082,white)
       }
       box(x,base-.049,z+depth*.5,w+thickness*2.72,.117,depth+.086,frame)
       if(det){
         for(let s of S)box(x+s*r*.34,base+spring*.5,z+.021,.039,spring,.053,iron)
         for(let i=1;i<4;i++)box(x,base+spring*i*.25,z+.032,w,.039,.044,iron)
       }
    }
    function rafter(x,y,z,w,h,d,ry=0){
       group(x,y,z,ry,()=>{
         const length=hypot(w*.5,h),pitch=atan2(h,w*.5)
         for(let s of S){
            box(s*w*.25,h*.5,0,length,.31,d,terracotta,0,0,-pitch*s)
            if(!far)box(s*w*.499,-.12,0,.19,.25,d,0x623e2c)
            if(near){
              for(let end of S)box(s*w*.25,h*.5,end*(d*.5-.048),length,.34,.125,roofTile,0,0,-pitch*s)
              for(let i=0;i<d-.22;i+=.64)box(s*(w*.5-.17),-.307,i-d*.5+.29,.39,.21,.167,dark)
            }
         }
         for(let s of S){
           const t=s*(d*.5-.259)
           mesh(granite,[-w*.5,0,t,w*.5,0,t,0,h,t],[0,0,w,0,w*.5,h],s>0?[0,1,2]:[0,2,1])
         }
         if(!far)rod(0,h+.113,-d*.51,0,h+.113,d*.51,.144,roofTile,8)
       })
    }
    function hip(x,y,z,w,d,h){
       const l=w*.5,f=d*.5
       for(let s of S){
         mesh(terracotta,[x-l,y,z+s*f,x+l,y,z+s*f,x,y+h,z],[0,0,w,0,l,hypot(h,f)],s>0?[0,1,2]:[0,2,1])
         mesh(terracotta,[x+s*l,y,z-f,x+s*l,y,z+f,x,y+h,z],[0,0,d,0,f,hypot(h,l)],s>0?[0,2,1]:[0,1,2])
       }
       if(near)for(let s of S)for(let u of S)rod(x+s*l,y,z+u*f,x,y+h,z,.118,roofTile,6)
    }
    // Carve low-relief acanthus leaves around a flared capital. The turned
    // neck, curled tips, palmettes and scrolls echo the Romanesque originals.
    const relief=new T.BufferGeometry()
    const detailP=[],detailUV=[],detailI=[]
    function carve(points,indices){
       const base=detailP.length/3
       for(const p of points){detailP.push(...p);detailUV.push(0,0)}
       for(const i of indices)detailI.push(i+base)
    }
    if(near){
       const count=24
       for(let i=0;i<count;i++){
          const turn=(a,r,h)=>{
             const y=TAU*a/count,c=cos(y),s=sin(y),v=r/max(abs(c),abs(s))
             return [c*v,h,s*v*1.119]
          }
          let fold=i%3===1?.018:0
          carve([turn(i,.137,.013),turn(i+1,.137,.013),turn(i,.172+fold,.118),turn(i+1,.172+(i%3===0?.018:0),.118),turn(i,.213,.266),turn(i+1,.213,.266)],[0,2,3,0,3,1,2,4,5,2,5,3])
       }
       for(const s of S)for(let i=-2;i<=2;i++){
         let x=i*.072,u=i*.05,h=.186+(i%2===0?.042:0)
         carve([[u,.007,s*.159],[x-.043,.128,s*.219],[x,.112,s*.252],[x+.043,.128,s*.219],[x,h,s*.247],[x,h-.015,s*.266]],[0,1,2,0,2,3,1,4,2,2,4,3,4,1,5,5,3,4,2,5,1,2,3,5])
       }
       relief.setAttribute('position',new T.Float32BufferAttribute(detailP,3))
       relief.setAttribute('uv',new T.Float32BufferAttribute(detailUV,2))
       relief.setIndex(detailI);relief.computeVertexNormals()
    }
    function plinth(u,y,i){
       k.add(relief,marble,ma.makeTranslation(u,y-.365,0))
       for(const s of S){
          const R=i%3===0?.047:.033
          for(const t of S)orb(u+.164*t,y-.145,.238*s,R*1.33,R*1.18,.041,marble)
          if(i%2===0)orb(u,y-.197,s*.235,.062,.075,.051,rose)
          else box(u,y-.172,s*.245,.11,.112,.041,marble,0,0,.785)
       }
       box(u,y-.098,0,.485,.059,.587,marble)
       box(u,y-.035,0,.557,.082,.657,marble)
    }
    // Rolled-rim pots repeat at intervals on the Cuxa sill.
    const potG=near?new T.LatheGeometry([[0,0],[.122,0],[.122,.044],[.139,.044],[.184,.246],[.202,.251],[.199,.291],[.179,.304],[.156,.287],[.162,.243],[0,.241]].map(([x,y])=>new T.Vector2(x,y)),9):null
    function topiary(x,y,z,i){
       k.add(potG,0x93503e,ma.makeTranslation(x,y,z))
       cylinder(x,y+.245,z,.023,.36,0x69523b,4)
       orb(x,y+.637,z,.194,.21,.195,0x324421)
       for(let j=0;j<5;j++){
          const a=i+j*2.4
          panel(x+sin(a)*.131,y+.635,z+cos(a)*.131,.551,.54,leaves,a,-.39)
       }
    }
    function colonnade(x,z,angle,n,width,y,jamb,rise,top,tint,pairShaft=false,point=0,pedestal=0){
       group(x,0,z,angle,()=>{
         const span=width/n,r=span*.437,cuxa=tint===pink||tint===blush
         if(cuxa){tint=marble;pedestal=.49}
         if(far){wall(0,y,0,width,top-y,.331,dark);return}
         const y1=y+jamb
         for(let i=0;i<n;i++){
           let cx=(i+.5-n*.5)*span
           if(cuxa&&i!==3){
             box(cx,y+.221,0,span+.006,.444,.444,marble)
             box(cx,y+.442,0,span+.004,.127,.546,marble)
             box(cx,y+.355,0,span+.006,.044,.491,rose)
             if(near&&i%2)topiary(cx,y+.49,0,i)
           }
           const a=arc(cx,y1,.265,r,rise,0,point,near?10:6),c=arc(cx,y1,-.265,r,rise,0,point,near?10:6)
           pair(dark,c,a)
           for(let s of S){
              const q=s===1?a:c
              pair(tint,q,q.map(([u,v,z])=>[u,top,z]),s<0,span,1)
              if(near){
                 let f=arc(cx,y1,.294*s,r,rise,0,point,10),g=arc(cx,y1,.294*s,r,rise,.117,point,10)
                 pair(cuxa?marble:s===1?light:tint,f,g,s<0)
              }
           }
           for(let s of S)box(cx+s*(r+span*.5)*.5,(top+y1)*.5,0,span*.5-r,top-y1,.526,tint)
         }
         for(let i=0;i<=n;i++){
            const u=(i-n*.5)*span
            const foot=y+pedestal
            if(cuxa&&(i===0||i===n)&&width>14)continue
            for(let p of (pairShaft?[-.161,.161]:[0])){
               cylinder(u,foot,p,pairShaft?.091:.131,jamb-pedestal,tint,near?8:5)
               if(near){
                  cylinder(u,foot+.104,p,.161,.123,tint,8)
                  cylinder(u,y1-.386,p,.162,.111,tint,8)
               }
            }
            if(near){
               box(u,foot+.065,0,.415,.141,.527,tint)
               if(cuxa){plinth(u,y1,i);continue}
               box(u,y1-.203,0,.394,.264,.491,tint)
               box(u,y1-.038,0,.532,.091,.615,light)
               for(let s of S)for(let u0 of S)box(u+s*.119,y1-.181,u0*.224,.088,.192,.107,point?light:blush,0,0,s*.321)
            }
         }
         if(pedestal>0&&!cuxa)box(0,y+pedestal*.5,0,width,pedestal,.519,limestone)
         box(0,top-.032,0,width+.1,.112,.605,dark)
       })
    }

    function belfry(){
       const x=9.976,z=-15.391,size=10.244,peak=33.43
       box(x,22.919,z,size,19.34,size,granite)
       for(let [y,w,h,m] of [[16.087,10.57,.317,stone],[21.412,10.607,.213,light],[31.82,10.48,.333,stone],[32.167,10.677,.193,light],[32.414,10.902,.287,dark]])
          box(x,y,z,w,h,w,m)
       hip(x,32.562,z,10.91,10.91,.891)
       if(far)return
       for(let j=0;j<4;j++)group(x,0,z,j*PI/2,()=>{
          const t=size*.5+.023
          for(let s of S){
             box(s*4.89,22.884,t,.382,18.04,.186,granite)
             for(let h of [22.62,27.148])for(let p of S)opening(s*2.08+p*.592,t,h,.832,1.78,.594,.147,0,stone)
             for(let h of [13.634,17.392])opening(s*2.077,t,h,.541,1.342,.379,.086)
             for(let alt of [16.384,21.708,26.228])box(s*4.414,alt+1.96,t,.341,4.085,.27,granite)
             if(near){
                for(let y of [22.36,26.91])box(2.08*s,y,t+.069,2.633,.192,.297,light)
                for(let y of [22.61,27.131])cylinder(2.08*s,y,t+.129,.107,1.977,light,8)
             }
          }
          if(near){
             box(0,23.42,t,.263,16.384,.256,granite)
             for(let y of [20.311,30.358]){
                for(let p=0;p<12;p++){
                   const x0=(p-5.5)*.739
                   const points=arc(x0,y,t+.122,.326,.312,0,0,6)
                   pair(ashColor,points,arc(x0,y,t+.122,.326,.312,.091,0,6))
                   box(x0-.352,y-.12,t+.048,.146,.418,.183,stone)
                }
                box(0,y+.579,t+.058,9.215,.219,.182,granite)
             }
             for(let i=0;i<24;i++)box((i-11.5)*.428,31.652,t+.121,.183,.295,.207,light)
          }
       })
       // The attached circular stair turret below the paired belfry openings.
       cylinder(14.88,upper,-19.396,2.028,10.33,granite,22)
       cylinder(14.88,15.953,-19.396,2.161,.189,stone,22)
       group(14.88,16.073,-19.396,0,()=>{
         k.add(new T.ConeGeometry(2.251,1.301,24),terracotta,ma.makeTranslation(0,.65,0),12,3)
       })
    }
    const ashColor=0xc1b19a
    function apse(x,z,r,y,h,m,a=0,gothic=false){
       if(wing)return wing.apse(x,z,r,y,h,m,a,gothic)
       group(x,0,z,a,()=>{
         const n=gothic?8:16
         cylinder(0,y,0,r,h-y,m,n)
         cylinder(0,h-.321,0,r+.137,.216,stone,n)
         k.add(new T.ConeGeometry(r+.409,2.33,n),terracotta,ma.makeTranslation(0,h+1.147,0),2*PI*r,r)
         if(!far)for(let j=0;j<n;j++)group(0,0,0,TAU*j/n,()=>{
            if(j%2===0||gothic){
               box(0,(h+y)*.5, r-.077,.401,h-y,.61,limestone)
               box(0,h-.814,r+.085,.52,.24,.549,light)
            }
            if(gothic||j%2===1)group(0,0,0,PI/n,()=>{
               const t=r*cos(PI/n)+.025
               if(gothic){
                  opening(0,t,lower+1.265,2.164,4.889,1.932,.155,.32,white,true)
                  box(0,lower+3.681,t+.186,.109,5.061,.228,white)
                  if(near)for(let u of S)pair(white,arc(.52*u,lower+6.163,t+.224,.413,1.011,0,.29),arc(.52*u,lower+6.163,t+.224,.413,1.011,.099,.29))
               }else opening(0,t,h-5.793,.612,2.12,.411,.124,0,light)
            })
         })
       })
    }
    function north(){
       if(wing)slab(4.017,17.553,-31.58,-20.522,11.628,granite)
       else{
       slab(-19.98,17.553,-31.58,-20.522,11.628,granite)
       slab(-19.98,-6.88,-36.6,-31.538,11.536,granite)
       slab(-20.004,4.156,-22.14,-9.945,12.298,granite)
       slab(-7.01,4.09,-41.031,-20.442,13.53,granite)
       }
       rafter(-1.456,13.521,-30.716,11.755,3.39,21.046)
       apse(-1.591,-40.873,5.174,-11,11.976,limestone)
       rafter(-13.471,11.501,-29.028,13.716,2.245,15.794)
       rafter(10.688,11.629,-25.705,11.893,2.218,14.151,PI/2)
       rafter(-8.303,12.277,-15.092,10.897,2.714,24.923,PI/2)
       if(!far){
          box(-12.956,13.186,-28.977,8.172,1.582,10.252,stone)
          box(-12.956,14.074,-28.977,8.22,.23,10.368,0x68807d)
          for(let j=0;j<=6;j++)box(-17+j*1.347,14.223,-28.977,.094,.083,10.374,light)
          for(let j=0;j<=9;j++)box(-12.95,14.228,-34.036+j*1.127,8.226,.104,.094,light)
          group(0,0,-36.618,PI,()=>{
            for(let j=0;j<4;j++)opening(9.02+j*2.758,.016,6.373,.779,1.844,.401,.091)
          })
       }
       // North service yard and parapet, following the curve of the site.
       const ramparts=[[-25,-26.2],[-25.21,-53.713],[-10.113,-69.665],[13.52,-69.665],[29.148,-41.86]]
       for(let j=1;j<ramparts.length;j++){
         const [x,z]=ramparts[j-1],[u,v]=ramparts[j],len=hypot(u-x,v-z)
         group((x+u)*.5,0,(z+v)*.5,atan2(z-v,u-x),()=>{
           wall(0,-13,0,len+.68,14.35,.813)
           wall(0,1.311,0,len+.781,.188,1.048,light)
         })
       }
       const edge=[...ramparts,[29.148,-20.74],[17.59,-20.74],[17.59,-31.604],[3.99,-31.604],[3.96,-41.093],[-6.992,-41.093],[-6.992,-36.674],[-20.02,-36.674],[-20.02,-26.16]]
       k.add(new T.ShapeGeometry(new T.Shape(edge.map(([x,z])=>new T.Vector2(x,-z)))),paving,ma.makeRotationX(-PI/2).setPosition(0,.31,0))
       for(let [x,z,r] of [[-8.61,-72.886,3.599],[-25.159,-40.324,1.763]])cylinder(x,-13,z,r,14.53,granite,20)
    }
    function exteriorHalls(){
       if(!wing)slab(-28.889,-17.44,-19.975,18.24,11.809,granite)
       rafter(-23.184,11.809,-.857,12.249,2.893,39.11)
       apse(-28.86,-14.25,3.892,-11,10.288,granite,PI*.5)
       if(!wing)slab(-27.62,-18.297,17.986,30.308,9.492,limestone)
       rafter(-22.952,9.492,24.013,9.941,2.239,12.803)
       apse(-22.973,30.414,4.591,-12.99,9.439,limestone,0,true)
       group(-28.935,0,0,-PI/2,()=>{
         for(let j=0;j<6;j++)opening(-6.99+j*4.19,.021,6.958,.896,2.428,.553,.167,0,light)
       })
       group(-27.651,0,0,-PI/2,()=>{
          for(let z of [20.318,24.121,27.88])opening(z,.019,lower+1.361,1.942,4.582,1.792,.165,.34,white,true)
          for(let z of [18.316,22.102,25.972,29.742])wall(z,-11,.015,.516,19.881,1.522,limestone)
       })
       // The curved eastern driveway meets the higher entrance to the Froville arcade.
       base(3.624,10.37,-19.98,16.788,upper)
       base(10.37,17.22,-19.98,-6.465,upper)
       base(10.37,17.22,-3.352,16.788,upper)
       base(16.53,17.32,-6.465,-3.352,portal)
       for(let z of [-6.647,-3.174])wall(13.829,portal,z,7.051,3.56,.371,limestone)
       if(!wing){
       slab(17.159,20.337,7.18,16.77,11.434,granite)
       slab(4.08,19.237,16.77,27.501,12.344,granite)
       slab(-.175,4.18,16.774,27.513,9.227,granite)
       }
       rafter(10.908,13.309,9.043,13.837,2.976,39.413)
       wall(4.121,11.301,3.694,.712,2.173,26.857)
       wall(4.114,upper,7.461,.675,7.657,7.26)
       wall(4.112,upper,-5.01,.649,7.669,10.418)
       wall(17.05,portal,-8.549,.622,10.287,4.26)
       if(wing)wall(17.036,5.449,1.89,.62,7.898,10.539)
       else wall(17.036,portal,1.89,.62,10.287,10.539)
       wall(17.14,portal+3.632,-4.922,.693,6.672,3.273)
       wall(17.496,11.326,11.9,5.559,2.158,9.75)
       wall(10.924,12.202,19.885,13.139,1.145,16.506)
       rafter(18.725,11.459,12.02,4.914,1.36,10.101)
       for(let j=0;j<4;j++){
          group(17.391,0,-7.994+4.096*j,PI/2,()=>opening(0,.039,9.715,2.261,1.981,1.27,.137,.32,light,true))
       }
       group(20.346,0,11.904,PI/2,()=>{
         for(let j=0;j<3;j++)for(let u of S.concat(0))opening((j-1)*3.002+u*.877,.017,6.025,.717,2.365,.628,.115,.21,limestone,true)
       })
       for(let j=0;j<6;j++)opening(5.876+1.839*j,27.541,6.489,1.326,4.038,1.21,.14,.28,light,true)
       if(near){
          for(let j=0;j<4;j++){
             box(4.581,9.361,5.188+j*2.28,.89,7.472,.527,limestone)
             if(!wing||!j)box(16.368,9.361,5.188+j*2.28,.89,7.472,.527,limestone)
          }
          // Pendant iron lamps hang from the open timber trusses.
          for(let z of [-8.34,-2.02,4.853,10.772,15.187]){
             const wood=0x4b3326
             box(10.4,12.153,z,12.992,.286,.301,wood)
             for(let s of S){
                const X=10.4+s*6.019
                wall(X,11.13,z,.377,1.898,.381,wood)
                box(X-s*.977,11.693,z,2.128,.209,.211,wood,0,0,.464*s)
                box(10.4+s*3.112,13.941,z,6.991,.231,.283,wood,0,0,-.437*s)
             }
             if(z===15.187)continue
             for(let i=0;i<8;i++){
                const a=i*PI/4
                const x=10.4+.687*sin(a),q=z+.687*cos(a)
                rod(x,10.376,q,10.4+.687*sin(a+PI/4),10.376,z+.687*cos(a+PI/4),.044,iron,5)
                cylinder(x,10.359,q,.066,.198,iron,6)
                orb(x,10.64,q,.052,.11,.052,fire)
                if(i%2===0)rod(x,10.376,q,10.4,11.219,z,.02,iron,5)
             }
             rod(10.4,11.218,z,10.4,12.161,z,.044,iron)
          }
          for(let z of [-7.722,-3.581]){
             panel(4.577,8.518,z,2.362,3.876,weaving,PI/2)
             rod(4.593,10.518,z-1.379,4.593,10.518,z+1.379,.054,0x927243)
             for(let j=0;j<27;j++)box(4.573,6.533,z-1.138+.088*j,.024,.143,.046,0xa98c5e)
          }
          if(!wing)for(let j=0;j<3;j++){
             const x=7.024+3.483*j
             panel(x,8.654,16.719,2.531,4.083,weaving,PI)
             rod(x-1.461,10.746,16.713,x+1.461,10.746,16.713,.052,0x927243)
          }
          group(16.705,0,1.979,-PI/2,()=>{
             for(let t of [-3.437,.311,3.741])opening(t,.037,6.854,1.847,3.211,1.987,.139,.34,light,true)
          })
       }
    }

    function stairs(x,z,angle,y,Y,length,w,n){
       group(x,0,z,angle,()=>{
         const h=(Y-y)/n,d=length/n
         for(let i=0;i<n;i++){
            const t=(i+.5)*d,level=y+(i+.5)*h
            box(0,level-.224,t,w,.448,d,paving)
            if(near)box(0,level-.023,t-Math.sign(h)*(d/2-.019),w+.009,.049,.068,light)
         }
         if(!near)return
         for(let s of S){
            for(let j=0;j<=3;j++){
               const t=(.093+.271*j),u=s*(w/2-.187)
               cylinder(u,y+t*(Y-y)-.163,length*t,.026,1.014,iron,6)
            }
            const u=s*(w/2-.187)
            rod(u,y+.873,0,u,Y+.873,length,.037,iron)
         }
       })
    }
    function lamp(x,y,z){
       if(!near)return
       box(x,y,z,.228,.409,.228,fire)
       box(x,y+.237,z,.342,.077,.342,iron)
       box(x,y-.217,z,.279,.061,.279,iron)
       for(let s of S)for(let t of S)box(x+s*.11,y,z+t*.11,.026,.468,.026,iron)
    }
    function vault(x,z,width,depth,y,rise,m,a=0){
       group(x,0,z,a,()=>{
         const r=width*.5
         pair(m,arc(0,y,-depth/2,r,rise,0),arc(0,y,depth/2,r,rise,0),false,width*1.5,depth)
       })
    }
    function easternGate(){
       // Old postern passage. A flight at the north wall turns at right angles
       // beneath the roof of the gatehouse to enter the Romanesque galleries.
       const t=turnHeight(),h=(upper-postBase)/6
       wall(28.685,-13,-30.661,.89,21.591,22.51)
       wall(32.55,-13,-26.166,.901,21.673,31.61)
       wall(24.702,-13,-20.237,8.84,24.665,.944)
       wall(24.957,-13,-11.259,16.08,24.63,1.711)
       wall(25.032,9.08,-15.614,16.027,2.556,10.409)
       rafter(25.056,11.63,-15.55,10.997,2.46,16.71,PI/2)
       wall(30.641,5.829,-31.213,3.968,2.818,21.418)
       rafter(30.614,8.651,-31.292,5.423,1.552,21.938)
       wall(30.606,postBase+3.31,-41.597,3.263,8.564-postBase-3.31,.688)
       wall(10.433,10.066,-15.224,13.469,3.286,10.218)
       wall(10.522,upper,-19.998,13.401,4.501,.485)
       wall(12.208,upper,-10.434,9.974,4.812,.519)
       wall(5.658,upper+3.162,-10.434,3.355,1.658,.541)
       vault(5.703,-10.434,3.165,.919,upper+1.956,1.224,limestone)
       for(let x of [4.208,7.198])wall(x,upper,-10.432,.218,2.084,.915,limestone)
       for(let s of S){
          const z=-10.431+s*.466
          pair(light,arc(5.703,upper+1.956,z,1.445,1.269,0),arc(5.703,upper+1.956,z,1.445,1.269,.224),s<0)
          lamp(7.844,upper+1.97,z)
       }
       if(!wing)group(4.186,0,-15.623,PI/2,()=>{
          for(let u of [-2.314,0,2.31])opening(u,.021,upper+.628,1.351,1.751,.952,.113,.19,light,true)
       })
       for(let j=0;j<4;j++){
          const x=8.508+j*2.221
          group(x,0,-10.736,PI,()=>opening(0,.011,upper+.688,1.066,1.953,.809,.111,.114,white,true))
          opening(x,-10.151,upper+.688,1.066,1.953,.809,.111,.114,white,true)
       }
       wall(16.81,upper,-18.653,.706,4.838,3.102)
       wall(16.859,upper,-11.889,.646,4.832,2.958)
       const edge=[-47.99,-46,-44,-41.88]
       const edgeRows=edge.map(z=>[29.093,32.118].map(x=>[x,entranceGround(x,z),z]))
       strip(paving,edgeRows,true,6.11,3.025)
       for(let s of S){
          const i=s<0?0:1
          const flank=edgeRows.map(row=>{
             const [x,y,z]=row[i];return [[x,y-.17,z],[x,y+.436,z]]
          })
          strip(granite,flank,s>0,6.11,.581)
          strip(granite,flank,s<0,6.11,.581)
          const q=edgeRows[0][i],v=edgeRows.at(-1)[i]
          rod(q[0],q[1]+.417,q[2],v[0],v[1]+.417,v[2],.127,light,7)
       }
       base(29.11,32.124,-41.88,-39.4,postBase)
       for(let i=0;i<4;i++){
          const z=-39.4+i*4.85,y=postBase+i*h
          stairs(30.594,z,0,y,y+h,3.62,3.053,10)
          base(29.11,32.124,z+3.62,i===3?-11.778:z+4.85,y+h)
          lamp(29.241,y+2.361,z+1.036)
          const spring=post(z+.54)+2.375
          vault(30.604,z+.54,2.741,.354,spring,1.079,limestone)
          const rib=arc(30.604,spring,z+.358,1.373,1.079,0)
          pair(light,rib,arc(30.604,spring,z+.358,1.625,1.079,.291),true,4,.291)
          for(let s of S)wall(30.61+s*1.462,y,z+.54,.189,spring-y+.082,.352,limestone)
       }
       base(28.551,29.11,-19.77,-12.092,t)
       for(let i=0;i<2;i++){
          const x=28.551-i*5.281,y=t+i*h
          stairs(x,-15.931,-PI/2,y,y+h,3.92,7.71,10)
          base(i===0?23.27:17.196,x-3.92,-19.774,-12.074,y+h)
          lamp(x-1.384,y+2.221,-12.237)
       }
       stairs(16.53,-4.909,-PI/2,portal,upper,6.16,3.132,16)
       lamp(16.618,portal+2.641,-6.267)
       lamp(16.618,portal+2.641,-3.513)
       const tunnel=[-41.98,-39.4,-35.78,-34.55,-30.93,-29.7,-26.08,-24.85,-21.23,-20.498]
       for(let i=1;i<tunnel.length;i++){
          const [z,Z]=[tunnel[i-1],tunnel[i]],section=z=>arc(30.602,post(z)+2.453,z,1.615,1.014,0)
          pair(granite,section(z),section(Z),false,4.71,Z-z)
       }
       vault(30.602,-41.644,3.128,2.114,postBase+2.167,1.214,limestone)
       vault(24.221,-15.926,7.932,14.428,8.301,1.466,granite,PI/2)
       group(30.594,0,-41.984,PI,()=>{
          const y=postBase+2.158
          pair(light,arc(0,y,.026,1.511,1.174,0),arc(0,y,.026,1.511,1.174,.422))
          for(let s of S){
             wall(s*1.721,postBase-.542,0,.416,2.711,.331,limestone)
             box(s*1.721,y,0,.521,.178,.421,white)
             lamp(s*1.795,y-.483,.324)
          }
          opening(0,.021,2.969,.553,1.641,.364,.096)
       })
       // The gateway to the elevated drive and the arches above.
       opening(24.83,-10.337,portal+.013,4.04,2.915,2.19,.333,0,limestone)
       for(let i=0;i<6;i++)opening(19.666+2.083*i,-10.364,8.832,.953,1.377,.63,.109,.19,light,true)
       group(33.04,0,-26.131,PI/2,()=>{
         for(let i=0;i<9;i++)opening(i*3.221-12.43,.013,4.847,.477,1.777,.352,.105)
       })
       if(!near)return
       for(let j=-7;j<=7;j++){
          const x=j*.266,h=2.901+2.146*sqrt(1-(x/2.025)**2)
          wall(24.83+x,portal,-10.286,.057,h,.057,iron)
       }
       for(let y of [3.256,4.521,5.837,6.013])box(24.83,y,-10.246,4.129,.097,.088,iron)
       for(let s of S){
          lamp(24.83+s*2.899,portal+2.529,-10.128)
          group(17.461,0,-4.912,PI/2,()=>{
             const y=portal+2.317
             if(s===1){
                pair(limestone,arc(0,y,.112,1.492,1.296,0),arc(0,y,.112,1.492,1.296,.342),false,5,.33)
                const soffit=arc(0,y,.103,1.49,1.296,0)
                pair(granite,soffit,soffit.map(([x])=>[x,y+1.671,.103]),false,3.1,1.623)
                vault(0,-.494,3.023,1.21,y,1.301,limestone)
             }
             wall(s*1.627,portal,0,.333,2.347,.423,limestone)
             box(s*1.64,y,0,.431,.165,.497,light)
             lamp(s*2.226,y+.094,.137)
          })
       }
       for(let j=0;j<3;j++){
          const z=-6.873+j*4.239
          cylinder(31.984,portal,z,.046,6.646,iron)
          rod(31.966,portal+6.399,z,31.966,portal+6.399,z+1.236,.05,iron)
          for(let s of S)panel(31.984+s*.013,portal+4.246,z+.638,1.067,4.241,banner,s*PI/2)
       }
       for(let j=0;j<6;j++){
          const z=-40.873+j*3.84
          wall(32.995,-11,z,.884,18.731,.653,granite)
          box(32.995,7.684,z,.931,.237,.739,light)
       }
    }
    function landscape(){
       // Angular outcrops below the road walk. Three distinct strata duck
       // into the slope. Only the exposed shoulder rises above the turf.
       const r=k.rng(43098),rocks=[0x777263,0x786d5d,0x696358,0x868071,0x665d51,0x827363]
       function heather(x,z,n,w,d){
          if(!near)return
          for(let i=0;i<n;i++){
            const u=x+(r()-.5)*w,v=z+(r()-.5)*d,y=groundAt(u,v)
            const a=r()*6.28,size=.565+.71*r()
            for(let j=0;j<2;j++){
              panel(u,y+size*.369,v,size*1.46,size,j||r()>.28?leaves:spray,a+j*1.437,r()*.42-.56)
            }
          }
       }
       const boulder=new T.IcosahedronGeometry(1,0)
       function crag(x,z,w,d){
          for(let i=0;i<5;i++){
            const u=x+w*(r()-.5),v=z+d*(r()-.5),roll=r()*.55-.16,size=w*(.28+r()*.27)
            const base=groundAt(u,v)
            for(let j=0;j<3;j++){
               ma.makeRotationY(roll).multiply(new T.Matrix4().makeRotationZ((x<0?.176:-.134)+r()*.035))
               ma.scale(sc.set(size*(1.39-.132*j),(.341+r()*.21)*size,size*(.776+.212*j)))
               ma.setPosition(u+j*.125,base+size*(j*.286-.34),v)
               k.add(boulder,rocks[(i*3+j)%6],ma)
            }
          }
          heather(x,z,13,w*1.94,d*1.92)
       }
       for(const site of [[-34.8,6,3.2,5],[-36.1,17,3.3,6],[-30.81,38,3.2,4],[-27.61,49,4,4],[-32.02,-30.91,3.6,3],[36.55,15,2.3,3.2],[43.2,-16,3.2,3.5],[39,-34.5,3.6,4],[34.8,52,2.41,4],[-5.62,50,3.7,4.1],[3.4,52.5,4.2,3.2]])crag(...site)
       if(near){
          for(let [x,z,n,w,d] of [[34.37,12,46,4.7,15],[39,-5.5,27,5,8],[44,-8.45,21,6.3,2.9],[51,3.7,23,2.9,5.5],[36,-43,23,2.75,3.3],[23.6,-56.3,27,3,7.5],[37.1,-56,32,6,2],[-33.26,26.4,74,5.2,23],[-33.9,-12.7,79,5.6,26],[-12.8,47,58,8,2.92],[13.8,48.32,54,9,2.27]])heather(x,z,k.eco?n*.65:n,w,d)
          for(let [x,z] of [[35.69,5.91],[39.2,18.38],[41.19,-10.48],[-35.7,30.52],[-28.17,46.56],[24.7,43.25],[42.81,-42.58]]){
             grove(x,groundAt(x,z)-.07,z,k.eco?4:6)
          }
       }
       // The lookout shares the inner edge with the measured pedestrian
       // path. Re-sample the DEM through its curved stone parapet.
       const stations=[-14.7,-9.1,-6.2,-1.9,3.8,9.9,14.5,16.95,19.4,21.7,24,26.3,28.6,31.05,33.5,39,45,54,64.3,73]
       for(let j=1;j<stations.length;j++){
          const lo=stations[j-1],hi=stations[j],n=Math.ceil((hi-lo)/(near?1.12:2.5))
          for(let i=0;i<n;i++){
             const z=lo+(hi-lo)*i/n,Z=lo+(hi-lo)*(i+1)/n
             const [x,y]=overlook(lip(z),z),[X,Y]=overlook(lip(Z),Z)
             const l=hypot(X-x,Z-z),a=atan2(X-x,Z-z)
             const thickness=.454
             box((x+X)*.5,(y+Y)*.5-1.698,(z+Z)*.5,thickness,5.051,l+.06,granite,a,-atan2(Y-y,l))
             box((x+X)*.5,(y+Y)*.5+.863,(z+Z)*.5,thickness+.072,.123,hypot(l,Y-y)+.009,stone,a,-atan2(Y-y,l))
             if(i===0){
                box(x,y+.402,z,.643,1.392,.622,granite,a)
                box(x,y+1.138,z,.711,.134,.694,light,a)
             }
             pair(paving,[overlook(1.38,z),overlook(1.38,Z)],[[x,y,z],[X,Y,Z]],false,l,lip(z)-1.38)
          }
       }
       if(near)for(let z of [20.96,26.91]){
           const [x,y]=overlook(2.339,z)
           for(let i=-1;i<=1;i++)box(x+i*.169,y+.446,z,.146,.079,1.89,0x8c6944)
           for(const s of S){
              box(x,y+.214,z+s*.665,.389,.403,.149,iron)
              box(x+.218,y+.706,z+s*.665,.063,.705,.081,iron)
           }
           for(let j=0;j<3;j++)box(x+.179,y+.668+j*.142,z,.077,.117,1.91,0x846143)
       }
    }
    // Original objects in the high gallery. This is an interpretation of
    // medieval enamelwork, not a reconstruction of a specific museum object.
    function gallery(){
       if(!near)return
       const brass=0xbd8941,gilt=0xe2b972,patina=0x93643a,lapis=0x193665,ruby=0x9d4831
       const caseGlass=palette(k).caseGlass
       caseGlass.userData.noShadow=true
       for(let s of S)group(s>0?5.687:wing?10.674:15.204,upper,8.311,s*PI/2,()=>{
         const walnut=0x493229
         box(0,.083,0,2.091,.166,.767,0x2d211b)
         box(0,.442,0,2.088,.667,.757,walnut)
         box(0,.784,0,2.126,.091,.814,0x765239)
         box(0,.838,0,2.029,.057,.746,0x814634)
         box(0,1.509,0,2.107,1.327,.802,caseGlass)
         box(0,2.188,0,2.133,.054,.826,0x6b4c33)
         for(let i of S){
            for(let j of S)box(i*1.045,1.513,j*.399,.027,1.344,.029,patina)
            box(0,2.144,i*.359,2.063,.032,.036,brass)
            box(i*.621,.821,.458,.441,.034,.151,0xede1c4,0,.45)
            for(let j=0;j<3;j++)box(i*.621,.849-.012*j,.444+j*.023,.323-.046*j,.006,.009,0x665040,0,.46)
         }
         if(s>0){
            // Gabled châsse with enamel recesses, gilded roundels and finials.
            for(let i of S)for(let j of S)box(.611*i,.941,j*.219,.103,.16,.132,patina)
            box(0,1.221,0,1.37,.554,.552,lapis)
            for(let i of S){
               box(0,1.631,.155*i,1.431,.044,.397,brass,0,.758*i)
               box(0,1.648,.154*i,1.357,.039,.337,lapis,0,.758*i)
               box(0,1.235,.294*i,1.392,.032,.026,gilt)
            }
            for(let Y of [.99,1.47,1.782])box(0,Y,0,1.43,.064,Y===1.782?.119:.618,gilt)
            for(let j=-3;j<=3;j++){
               let x=.209*j
               box(x,1.235,.287,.027,.494,.042,brass)
               box(x,1.674,.176,.026,.033,.42,gilt,0,.758)
               if(j%2)orb(x,1.847,0,.052,.083,.052,gilt)
               if(j<3)for(let i of S){
                  orb(x+.106,1.227+i*.111,.296,.076,.089,.022,gilt)
                  orb(x+.106,1.227+i*.111,.309,.057,.062,.018,i>0?ruby:lapis)
               }
            }
         }else{
            // Footed chalice and a processional cross on metal armatures.
            const goblet=[[0,0],[.18,0],[.18,.033],[.139,.052],[.078,.118],[.031,.143],[.036,.202],[.069,.231],[.069,.27],[.031,.301],[.031,.365],[.124,.392],[.187,.474],[.196,.576],[.184,.585],[.173,.505],[.122,.437],[0,.413]]
            for(let i of S)k.add(new T.LatheGeometry(goblet.map(a=>new T.Vector2(...a)),12),gilt,ma.makeTranslation(.689*i,.874,0))
            box(0,1.428,0,.112,1.095,.067,gilt)
            box(0,1.657,0,.72,.098,.069,gilt)
            box(0,1.428,.037,.052,1.034,.011,lapis)
            box(0,1.657,.039,.68,.047,.013,lapis)
            for(let [x,y] of [[0,1.658],[0,1.954],[.337,1.658],[-.337,1.658],[0,1.025]]){
              orb(x,y,.032,.081,.077,.038,brass)
              orb(x,y,.069,.056,.055,.027,ruby)
            }
         }
       })
    }
    function entries(){
       for(const path of links){
          const rows=[]
          for(let i=1;i<path.length;i++){
             const p=path[i-1],q=path[i],n=Math.ceil(hypot(p[0]-q[0],p[1]-q[1])/.765)
             for(let j=i===1?0:1;j<=n;j++)rows.push(p.map((a,k)=>a+(q[k]-a)*j/n))
          }
          const offset=(u,h=0)=>rows.map(([x,z,dx,dz])=>{
             x+=u*dx;z+=u*dz
             return [x,linkGrade(x,z)+h,z]
          })
          const n=near?6:2,len=rows.length*.716
          for(let j=0;j<n;j++)pair(paving,offset(j*2/n-1),offset((j+1)*2/n-1),false,len,3.4/n)
          for(const s of S){
             let a=offset(s,.111),b=offset(s*1.124,.111),low=offset(s*1.124,-.56)
             pair(limestone,a,b,s<0,len,.231)
             pair(granite,b,low,s<0,len,.67)
             pair(stone,offset(s),a,s<0)
             if(!near)continue
             const l=a.length-4
             for(let i=2;i<l;i++){
                const [x,y,z]=a[i],[X,Y,Z]=a[i+1]
                rod(x,y+.783,z,X,Y+.783,Z,.033,iron,5)
                if(i%3===2||i===l-1)cylinder(x,y-.04,z,.031,.854,iron,5)
             }
          }
       }
    }
    function drive(){
       entries()
       base(17.301,32.139,-10.517,8.79,portal)
       for(let [x,z,w,d] of [[32.19,-.884,.668,19.185],[30.253,8.608,4.563,.542],[18.938,8.601,3.402,.547]]){
          wall(x,-13,z,w,17.069,d)
          box(x,4.083,z,w+.093,.143,d+.093,light)
       }
       const n=near?55:21
       const ts=Array.from({length:n+1},(_,i)=>entryLength*i/n)
       const lanes=near?8:2
       for(let i=0;i<lanes;i++){
          const rows=ts.map(t=>[i,i+1].map(j=>ramp((j/lanes-.5)*7.428,t)))
          strip(paving,rows,true,entryLength,7.428/lanes)
       }
       for(let s of S){
          const edge=ts.map(t=>ramp(s*3.697,t))
          const top=edge.map(([x,y,z],j)=>[x,y+.862*clamp((n-j)*4/n),z])
          const foot=edge.map(([x,y,z])=>[x,-14,z])
          pair(granite,foot,top,s<0,entryLength,14)
          pair(granite,edge,top,s>0,entryLength,.834)
          for(let i=1;i<=n;i++){
             rod(...top[i-1],...top[i],.168,light,near?6:4)
             if(near&&i%9===1){
                let [x,y,z]=top[i]
                wall(x,y-.542,z,.562,.912,.562,granite)
                box(x,y+.393,z,.626,.108,.626,light)
             }
          }
       }
       if(near)for(let i=-1;i<=1;i+=2){
           const a=ts.map(t=>ramp(i*3.251,t)),b=ts.map(t=>ramp(i*3.566,t))
           for(let row of [...a,...b])row[1]+=.025
           pair(light,a,b,i>0)
       }
    }
    function grove(x,y,z,n){
       const bark=0x57432c
       cylinder(x,y,z,.104,1.655,bark,7)
       for(let j=0;j<n;j++){
          const a=j*2.416,r=.53+.441*rand(),X=x+sin(a)*r,Z=z+r*cos(a),Y=y+1.677+rand()*1.78
          rod(x,y+.86,z,X,Y,Z,.047,bark,5)
          orb(X,Y,Z,.336,.373,.294,0x3d571f)
          for(let m=0;m<11;m++){
             const ang=m*2.396,dx=sin(ang),dz=cos(ang),r=.259+rand()*.296
             const size=.783+rand()*.649
             panel(X+dx*r,Y+rand()*.91-.267,Z+dz*r,size,size,leaves,ang+rand()*.721,-.798+rand())
          }
       }
    }
    function parterre(x,z,y,w,d,tree=false){
       box(x,y+.083,z,w,.167,d,0x514332)
       if(!near)return
       for(let s of S){
          box(x+s*(w*.5-.102),y+.111,z,.195,.219,d,0x42572c)
          box(x,y+.117,z+s*(d*.5-.103),w-.416,.224,.18,0x445226)
          box(x+s*(w*.5+.049),y+.059,z,.101,.122,d+.206,stone)
          box(x,y+.059,z+s*(d*.5+.049),w,.122,.104,stone)
       }
       const cuxa=y===upper
       if(cuxa)box(x,y+.173,z,w-.93,.041,d-1.169,0x788236)
       for(let i=0;i<61;i++){
          const angle=rand()*PI,phase=TAU*i/61
          const dx=sin(phase),dz=cos(phase),skew=max(abs(dx),abs(dz))
          const t=.243+rand()*.51
          const a=x+(cuxa?dx*(w*.5-t)/skew:(rand()-.5)*(w-.566))
          const b=z+(cuxa?dz*(d*.5-t)/skew:(rand()-.5)*(d-.502))
          const size=(.571+.535*rand())*(cuxa?.71:x<0?.91:1)
          for(let j=0;j<2;j++)panel(a,y+.144+size*.393,b,size,size,j===1&&i%3?spray:leaves,angle+PI*j/2,-.331+rand()*.482)
       }
       if(!cuxa&&x<0)for(let s of S){
         const u=x+s*w*.26,v=z-d*.385
         box(u,y+.301,v,.024,.346,.032,iron)
         box(u,y+.487,v,.281,.027,.156,0xf1dec1,-.058,.539)
       }
       if(tree)grove(x,y+.171,z,8)
    }
    function court(){
       base(-17.583,1.371,-8.68,12.438,upper)
       base(1.371,3.624,.33,3.83,upper)
       for(let [z,t] of [[-8.684,.331],[3.83,12.436]])wall(2.612,upper,(z+t)/2,2.591,6.044,t-z)
       wall(2.594,upper+2.978,2.074,2.641,3.076,3.515)
       vault(2.709,2.075,3.583,3.662,upper+1.875,1.161,limestone,PI/2)
       if(!wing)wall(-8.12,upper,-9.37,19.216,6.748,1.437)
       for(let s of S){
          colonnade(-8.12,2.07+s*7.18,s<0?0:PI,7,12.36,upper,1.947,.746,8.81,pink)
          colonnade(-8.12+s*6.18,2.07,s<0?PI/2:-PI/2,7,14.36,upper,1.947,.801,8.81,blush)
          box(-8.12,9.194,2.07+s*(wing&&s>0?8.64:8.83),19.552,.239,wing&&s>0?3.786:4.163,terracotta,0,-s*.237)
          box(-8.12+s*7.845,9.165,2.07,4.155,.236,14.082,terracotta,0,0,s*.239)
          if(near){
            // Planked soffits, rafters and a weathered inner wall plate.
            box(-8.12,9.034,2.07+s*(wing&&s>0?8.64:8.83),19.552,.087,wing&&s>0?3.786:4.163,0x714932,0,-s*.237)
            box(-8.12+s*7.845,9.005,2.07,4.155,.087,14.082,0x724d37,0,0,s*.239)
            for(let j=-11;j<=11;j++){
               box(-8.12+j*.811,8.953,2.07+s*(wing&&s>0?8.64:8.83),.087,.112,wing&&s>0?3.774:4.145,j%3?0x4f3427:0x52372b,0,-s*.237)
               if(abs(j)<=8)box(-8.12+s*7.845,8.926,2.07+j*.822,4.087,.104,.091,j%3?0x523829:0x654332,0,0,s*.239)
            }
            box(-8.12,8.691,2.07+s*7.428,19.05,.211,.172,0x4a3025)
            box(-8.12+s*6.411,8.578,2.07,.172,.191,14.422,0x4a3025)
          }
          box(-8.12,8.701,2.07+s*6.861,13.211,.191,.331,dark)
          box(-8.12+s*5.873,8.695,2.07,.334,.172,13.632,dark)
          for(let t of S)parterre(-8.12+s*3.467,2.07+t*3.996,upper,3.866,4.737,true)
       }
       if(!near)return
       // Inlaid wall seats under the arcades and a staggered course at
       // the height of the roof plate.
       for(let s of S){
          const x=-8.12+s*9.056
          for(let t of S){
             const z=2.07+t*4.837
             box(x,upper+.257,z,.391,.503,6.027,granite)
             box(x-s*.044,upper+.518,z,.549,.113,6.042,limestone)
             for(let j=-2;j<=2;j++){
                box(x,upper+.761,z+j*1.18,.444,.487,.317,granite)
                box(x,upper+1.016,z+j*1.18,.46,.07,.368,light)
             }
          }
       }
       for(let j=0;j<7;j++)if(!wing||j!==3)opening(-15.937+j*2.631,-8.622,upper+1.081,1.016,1.413,.616,.131,0,light,true)
       for(let s of S)group(-8.12+9.359*s,0,2.07,-s*PI/2,()=>{
          for(let z of [-7.443,-4.116,4.112,7.441])opening(z,.112,upper+1.162,.846,1.735,.851,.132,.21,white,true)
       })
       for(let s of S){
          for(let n=0;n<21;n++){
             const t=(n-10)*.549
             box(-8.12+t,8.584,2.07+s*6.915,.103,.211,.371,rose)
             box(-8.12+s*5.939,8.584,2.07+t,.371,.211,.105,rose)
          }
       }
       // Pink marble fountain at the centre of Cuxa.
       group(-8.12,upper,2.07,0,()=>{
          // Broad octagonal pink marble tazza with eight waterspouts.
          const profile=[[0,.018],[1.208,.018],[1.208,.078],[1.136,.122],[.717,.132],[.639,.193],[.595,.266],[.44,.304],[.424,.355],[.354,.391],[.338,.506],[.426,.547],[.426,.592],[.696,.66],[1.097,1.008],[1.121,1.084],[1.178,1.099],[1.179,1.169],[1.144,1.194],[1.042,1.194],[1.013,1.099],[.896,.934],[.083,.891],[0,.898]]
          k.add(new T.LatheGeometry(profile.map(([x,y])=>new T.Vector2(x,y)),8,PI/8),marble)
          group(0,0,0,PI/8,()=>cylinder(0,1.105,0,1.047,.036,water,8))
          cylinder(0,1.117,0,.137,.265,marble)
          orb(0,1.387,0,.148,.09,.148,marble)
          for(let i=0;i<8;i++){
             const a=i*PI/4
             group(0,0,0,a,()=>{
                orb(0,.95,.947,.149,.161,.117,marble)
                orb(0,.899,1.031,.096,.089,.069,marble)
                for(let s of S){
                   orb(s*.104,1.035,.993,.053,.04,.048,marble)
                   orb(s*.046,.969,1.054,.017,.018,.012,dark)
                   orb(s*.099,.887,.998,.042,.116,.071,rose)
                   box(s*.049,.991,1.065,.086,.024,.026,blush,0,0,s*.389)
                }
                orb(0,.885,1.098,.038,.027,.01,dark)
                orb(0,.842,1.072,.061,.026,.04,marble)
                orb(0,.936,1.082,.031,.031,.023,marble)
             })
             const p=j=>[cos(a)*(.097+.076*j),1.387+.082*j-.0164*j*j,sin(a)*(.097+.076*j)]
             for(let j=0;j<8;j++)rod(...p(j),...p(j+1),.009,0x9cbec6,4)
             orb(.694*cos(a),1.144,.694*sin(a),.034,.005,.031,0xa1b7ae)
          }
       })
    }
    function southern(){
       if(!wing){
       slab(-18.153,-9.788,12.436,27.396,9.799,granite)
       slab(-6.136,1.741,12.436,27.396,9.788,granite)
       wall(-7.962,8.893,19.877,3.71,.912,14.881)
       vault(-7.96,19.93,3.735,15.073,7.721,1.283,limestone)
       rafter(-8.186,9.797,19.864,15.553,2.586,20.594,PI/2)
       wall(-7.962,lower+3.491,27.094,3.752,5.517,.642)
       vault(-7.962,27.087,3.841,.939,lower+2.182,1.367,limestone)
       pair(light,arc(-7.962,lower+2.182,27.567,1.849,1.369,0),arc(-7.962,lower+2.182,27.567,1.849,1.369,.217))
       base(-9.802,-6.129,12.408,13.29,upper)
       base(-9.802,-6.129,19.029,20.393,down(19.035))
       base(-9.802,-6.129,26.137,27.446,lower)
       for(let z of [13.29,20.393]){
          stairs(-7.965,z,0,down(z),down(z+5.75),5.743,3.718,15)
          for(let s of S)lamp(-7.965+s*1.668,down(z+2.414)+2.274,z+2.414)
       }
       for(let x of [-16.425,-14.218,-11.94,-4.49,-2.179,.121])opening(x,27.43,5.484,1.154,1.834,1.271,.152,.211,white,true)
       }else rafter(-6.914,11.438,16.961,9.949,2.295,23.511,PI/2)
       base(-18.48,18.887,27.405,44.793,lower)
       wall(-20.158,-13,38.461,3.931,15.127,10.709)
       wall(-18.118,-13,37.556,.544,16.302,14.408)
       wall(18.976,-13,36.536,.694,17.381,19.274)
       wall(-1.532,-13,44.861,41.282,15.101,.678)
       box(-1.532,2.164,44.861,41.341,.171,.761,light)
       wall(1.819,-13,39.179,6.202,19.046,12.202)
       wall(11.799,-13,45.167,14.783,17.511,1.463)
       rafter(1.821,6.04,39.226,6.637,1.487,12.962)
       colonnade(-9.38,32.06,0,6,15.36,lower,2.113,1.012,4.33,white,true,.24)
       colonnade(-17.06,38.198,PI/2,6,12.287,lower,2.113,1.017,4.33,white,true,.24,.49)
       box(-9.694,4.941,29.771,17.208,.276,5.663,terracotta,0,.26)
       box(-17.581,4.484,38.173,2.256,.296,12.986,terracotta,0,0,-.223)
       colonnade(10.38,32.06,0,5,11.32,lower,2.286,1.301,4.798,stone,true,.379)
       colonnade(10.38,42.248,PI,5,11.32,lower,2.286,1.301,4.798,light,true,.379,.371)
       colonnade(16.04,37.154,-PI/2,5,10.188,lower,2.286,1.301,4.798,stone,true,.379,.371)
       box(9.314,5.469,29.833,20.357,.294,5.618,terracotta,0,.279)
       box(11.676,5.037,43.755,15.997,.287,3.931,terracotta,0,-.214)
       box(17.578,5.063,37.103,3.946,.299,10.304,terracotta,0,0,.213)
       if(!near)return
       for(let x of [-13.155,-4.503])for(let z of [35.624,41.201])parterre(x,z,lower,5.08,4.134,z===41.201)
       for(let s of S)for(let t of S)parterre(10.38+s*2.967,37.137+t*2.38,lower,3.585,3.151,false)
       cylinder(10.38,lower,36.27,.68,.187,light,8)
       cylinder(10.38,lower+.166,36.27,.46,.268,stone,8)
       cylinder(10.38,lower+.392,36.27,.206,1.238,white,8)
       box(10.38,lower+1.665,36.27,.508,.167,.478,stone)
       box(10.38,lower+2.218,36.27,.144,.928,.151,white)
       box(10.38,lower+2.359,36.27,.721,.149,.15,white)
       for(let x of [-16.972,-12.238,-4.514,.989,5.311,9.726,14.141])if(!wing||x<5.4||x>10.4)opening(x,27.553,lower+.917,1.167,1.416,.848,.116,.21,light,true)
       for(let j=0;j<4;j++){
          const x=-15.913+j*5.563
          box(x,lower+.416,43.966,2.052,.16,.562,white)
          for(let s of S)box(x+s*.755,lower+.187,43.966,.263,.361,.409,stone)
       }
    }
    const wing=near&&extension()?window.CloisterGallery.open({k,T,box,group,rod,slab,orb,cylinder,opening,arc,pair,vault,panel,
       wall,stairs,lamp,colonnade,granite,limestone,terracotta,paving,fire,marble,mesh,caseGlass:palette(k).caseGlass}):null
    const phases=k.phases||((...s)=>s.forEach(f=>f()))
    group(b.x,0,b.z,b.ry,()=>{
       phases(belfry,north)
       if(far){
          for(let [x,z,w,d,h] of [[-23.201,-.536,11.417,38.6,11.76],[-22.991,25.322,9.63,15.721,9.577],[-8.241,19.94,20.329,15.276,9.894],[10.638,3.273,13.768,48.617,13.218],[25.088,-15.531,16,10.535,11.62],[30.664,-30.979,4.697,21.411,8.27],[25.1,-.99,14.602,19.872,3.25],[-8.114,1.872,22.377,22.492,5.84],[.153,36.227,38.862,18.722,1.63]]){
             wall(x,-13,z,w,13+h,d)
             if(h>7)rafter(x,h,z,w,2.998,d)
          }
          return
       }
       phases(exteriorHalls,easternGate,drive,court,gallery,southern,landscape)
       if(wing)phases(wing.build)
    })
 }
 window.Landmarks ||= {}
 window.Landmarks.cloisters={bins:['1064383'],ignoreBins:['1064383'],north:19,
   get walls(){return walls.concat(extension()?open:closed)},
   get lifts(){return extension()?.lifts||[]},
   init,maskTree,block,walk,build,phased:true,phaseMid:true,nearRange:157,midRange:382}
})()
