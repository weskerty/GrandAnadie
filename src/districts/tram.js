;(()=>{
 'use strict'
 // S is metres along the horizontal chord from Manhattan. Local -Z faces
 // the island. All bridge and cable heights share the harbor datum.
 const L=958.55058,C=L/2,ry=-1.47203963618,cx=811.691838,cz=-5346.537677,track=5.2,H=6.42
 const {sin,cos,max,min,abs,hypot,atan2,ceil,PI}=Math,co=cos(ry),si=sin(ry),S=[-1,1]
 const mix=(a,b,t)=>a+(b-a)*t,sat=t=>min(1,max(0,t)),ease=v=>{const t=sat(v);return t*t*(3-2*t)}
 const red=0xbd2527,wine=0x762025,ivory=0xf3efdf,steel=0x697982,silver=0xa8b3b4,coal=0x25333a,ink=0x162025
 const white=0xe3e6dd,beam=0x52626b,concrete=0xaaa497,brown=0x604941,amber=0xefb753
 function world(x,y,s,yaw=-ry,pitch=0){
  const z=C-s
  return {x:cx+x*co+z*si,y,z:cz-x*si+z*co,yaw,pitch}
 }
 const stops=[{s:0,d:1,n:40,base:0,rise:6.8},{s:L,d:-1,n:6,base:0,rise:.85}]
 const pylons=[187,488,886]
 function ground(k,x,s){
  const p=world(x,0,s),v=k.height?.(p.x,p.z)
  return Number.isFinite(v)?v:0
 }
 function setup(k){
  for(const p of stops){
   p.base=ground(k,0,p.s)
   p.top=p.base+p.rise
   p.end=7.2+p.n*.3
   p.bottom=ground(k,0,p.s+p.d*p.end)+.035
  }
 }
 function stations(i,x=0){
  const p=stops[i],o=world(x,p.top+1.58,p.s-p.d*2.55,-ry-(i?PI:0),-.064)
  o.station=i;return o
 }
 // Running floors stay level at the loading gates. The support knot
 // shoulders are rounded to keep camera velocity continuous over a saddle.
 function raw(s){
  if(s<6)return stops[0].top
  if(s>L-6)return stops[1].top
  function arc(a,b,x,y,sag){
   const t=(s-a)/(b-a)
   return mix(x,y,t)-sag*4*t*(1-t)
  }
  if(s<187)return arc(6,187,stops[0].top,56.4,2.85)
  if(s<488)return arc(187,488,56.4,76.62,6.06)
  if(s<886)return arc(488,886,76.62,41.05,8.06)
  return arc(886,L-6,41.05,stops[1].top,1.1)
 }
 function floor(s){
  if(s<=2.6||s>=L-2.6)return raw(s)
  return (raw(s-3)+4*raw(s-1.5)+6*raw(s)+4*raw(s+1.5)+raw(s+3))/16
 }
 function walk(x,z,eye){
  const s=C-z,p=s<C?stops[0]:stops[1],u=(s-p.s)*p.d
  if(u< -7.3||u>p.end+.05||abs(x)>(u>7.2?1.79:2.82))return null
  const v=mix(p.top,p.bottom,sat((u-7.2)/(p.end-7.2)))
  return Number.isFinite(eye)&&(eye<v+.76||eye>v+4.4)?null:v
 }
 function block(x,z,eye){
  const s=C-z,p=s<C?stops[0]:stops[1],u=(s-p.s)*p.d
  if(u>=-8.8&&u<=7.5&&eye<=p.top+6){
   if(u< -7.32&&abs(x)<9.25)return true
   if(abs(x)>7.67&&abs(x)<9.7&&u<6.48)return true
   if(eye>p.top+.7&&abs(x)>2.87&&abs(x)<3.34)return true
   if(abs(abs(x)-2.26)<.445&&abs(u-5.11)<.69)return true
   if(abs(abs(x)-2.34)<.501&&abs(u+5.02)<1.42)return true
   if(eye<p.top+.7&&abs(x)<2.87)return true
  }
  if(u>7.13&&u<p.end&&abs(abs(x)-1.96)<.144)return true
  for(const a of pylons)if(abs(a-s)<2.15&&abs(x)<2.06)return true
  return false
 }
 const palettes=new WeakMap()
 function palette(k){
  const key=k.shared||k,T=k.T
  if(palettes.has(key))return palettes.get(key)
  const bright=new T.MeshBasicMaterial({color:0xffedcb,toneMapped:false})
  const rear=new T.MeshBasicMaterial({color:0xf44531,toneMapped:false})
  const glass=new T.MeshStandardMaterial({color:0x5d96a2,roughness:.18,metalness:.31,transparent:true,opacity:.14,
    depthWrite:false,side:T.DoubleSide,forceSinglePass:true})
  glass.customProgramCacheKey=()=>'airopeGlass.2'
  glass.onBeforeCompile=shader=>{
   const u=k.daylight?.uniforms
   if(u)Object.assign(shader.uniforms,{ropeLight:u.nySkyLight,ropeSun:u.nySolar,ropeDirect:u.nyDirect})
   const light=u?'uniform vec3 ropeLight,ropeSun;uniform float ropeDirect;\n':
     'const vec3 ropeLight=vec3(1.),ropeSun=vec3(-.356,.683,.638);const float ropeDirect=1.;\n'
   shader.fragmentShader=light+shader.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 eyeDir=normalize(vViewPosition);
    vec3 ray=inverseTransformDirection(reflect(-eyeDir,normal),viewMatrix);
    float glancing=pow(1.0-abs(dot(eyeDir,normal)),3.);
    vec3 sky=mix(vec3(.097,.14,.17),vec3(.69,.87,1.1),smoothstep(-.1,.45,ray.y));
    #ifdef NY_SKY_AVAILABLE
      sky=nySky(ray,sky,2.09);
    #else
      sky*=ropeLight;
    #endif
    sky+=vec3(2.4,1.96,1.62)*ropeDirect*pow(max(0.,dot(ropeSun,ray)),340.);
    outgoingLight=mix(outgoingLight,sky,.46+.44*glancing);
    diffuseColor.a+=glancing*.47;
    #include <opaque_fragment>
   `)
   k.weather?.glazing?.(shader,'tram')
   k.skyProbe?.(shader)
  }
  function floorTile(rubber){
   const t=k.tex(256,256,c=>{
    const rand=k.rng(rubber?191:663)
    c.fillStyle=rubber?'#434448':'#b1a99a';c.fillRect(0,0,256,256)
    for(let n=0;n<12500;n++){
     c.fillStyle=n%2?'#17161036':'#fbefdf25';c.fillRect(rand()*256,rand()*256,1.71,1.4)
    }
    if(rubber){
     for(let j=0;j<24;j++){
      c.fillStyle='#100f1329';c.fillRect(j*256/24,0,1.35,256)
      c.fillStyle='#ddd8d21d';c.fillRect(j*256/24+2,0,1.01,256)
     }
    }else{
     c.strokeStyle='#514f46';c.lineWidth=2;c.strokeRect(0,0,256,256)
     c.strokeStyle='#d2caba';c.lineWidth=1;c.strokeRect(2,2,252,252)
    }
   })
   t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rubber?1.44:1.03,rubber?1.04:1.03)
   return new T.MeshStandardMaterial({map:t,roughness:.73,metalness:rubber?.04:0})
  }
  const tread=floorTile(true),tile=floorTile(false)
  for(const m of [bright,rear,glass])m.userData.noShadow=true
  const signs=[]
  function label(text,bg,fg,font=64){
   const n=signs.length
   signs.push([text,bg,fg,font])
   return n
  }
  const city=label('MANHATTAN', '#12252f','#fff'),isle=label('ROOSEVELT ISLAND','#12252f','#fff')
  const route=label('Roosevelt Island Tramway','#b82929','#fff')
  const leave=label('Exit   ↓','#152020','#ffffff'),admit=label('Tram   ↑','#19222c','#ffffff')
  const logo=label('Roosevelt Island','#bc2427','#ffffff',69)
  const numbers=[label('01','#b92323','#fff',81),label('02','#b92323','#fff',81)]
  const texture=k.tex(1024,1024,(c,w,h)=>{
   for(let i=0;i<signs.length;i++){
    const [text,bg,fg,font]=signs[i],y=i*128
    c.fillStyle=bg;c.fillRect(0,y,w,128)
    c.textAlign='center';c.textBaseline='middle'
    c.fillStyle=fg;c.font='bold '+font+'px Arial'
    c.fillText(text,w*.5,y+65,w-32)
    if(i<3){c.fillStyle='#e7ede5';c.fillRect(14,y+18,9,92)}
   }
  })
  const print=new T.MeshStandardMaterial({map:texture,roughness:.74})
  function plaque(k,id,x,y,z,width,height,rotation){
   const g=new T.PlaneGeometry(1,1)
   const uv=g.attributes.uv
   for(let j=0;j<4;j++)uv.setY(j,1-(id+.974-uv.getY(j)*.948)/8)
   const m=new T.Matrix4().makeRotationY(rotation).scale(new T.Vector3(width,height,1)).setPosition(x,y,z)
   k.add(g,print,m);g.dispose()
  }
  const r={city,isle,route,leave,admit,logo,numbers,plaque,bright,rear,glass,tread,tile}
  palettes.set(key,r)
  return r
 }
 function terminal(k,i,lod,m){
  const p=stops[i],{box,rod}=k,far=lod===2,near=!lod,y=p.top,h=p.base
  // Both cabins have through-view windows. Board from a broad central
  // island and leave down the open stairs at the cable end of the station.
  k.group(0,0,C-p.s,i?PI:0,()=>{
   const roof=y+9.7
   box(0,y-.54,.64,19.6,.78,15.43,steel)
   box(0,(h+y)/2-1.1,.58,5.86,max(.58,y-h)+1.82,15.36,concrete)
   box(0,y-.17,.38,5.94,.34,15.16,near?m.tile:0xb6b7af)
   box(0,(roof+h)*.5,8.06,19.71,roof-h,1.46,0x737d81)
   for(const j of S){
    box(j*8.76,(roof+h)/2-.36,.26,1.68,roof-h+.72,14.12,beam)
    box(j*5.2,y-.04,-.3,4.27,.09,14.47,ink)
    box(j*8.7,y+3.36,-.28,2.02,6.8,13.03,0x748a94)
    box(j*8.81,(h+y)*.5-1,-6.99,1.45,y-h+2,1.45,steel)
   }
   box(0,roof,0,20.08,.66,19.41,0xb2bec0)
   box(0,roof-.53,0,20.04,.45,19.38,coal)
   box(0,roof-1.37,-9.12,19.63,1.31,.46,ink)
   box(0,roof-2.04,-9.13,19.64,.19,.53,red)
   if(!far){
    m.plaque(k,i?m.isle:m.city,0,roof-1.37,-9.37,10.84,1.16,PI)
    m.plaque(k,m.route,0,y+3.33,7.307,5.8,.77,PI)
    for(let n=-8;n<=8;n++)box(n*1.17,roof+.36,0,.077,.118,19.29,steel)
    for(let n=-7;n<=7;n+=2){
     box(0,roof-.91,n,19.1,.43,.24,steel)
     if(near)box(0,roof-1.16,n,3.43,.06,.13,m.bright)
    }
    for(const j of S){
     const a=j*5.2
     box(a,y+6.95,-.7,4.82,.22,15.64,steel)
     box(a,y+6.57,-.7,.52,.59,15.6,coal)
     box(j*9.71,y+3.87,0,.13,3.2,14.67,0x294554)
     for(let n=-7;n<=7;n+=2){
      box(j*9.83,y+4.11,n,.27,6.14,.11,steel)
      if(near){
       box(j*7.82,y+4.09,n,.21,6.28,.145,ink)
       box(j*5.21,y+7.86,n,5.15,1.64,.11,steel)
      }
     }
     box(j*9.96,y+5.97,0,.34,.24,15.38,red)
     m.plaque(k,m.route,j*9.995,y+6.78,0,8.11,1.31,j*PI*.5)
     box(j*2.71,y+.024,.07,.39,.048,14.12,amber)
     for(const n of [-4.63,4.6]){
      box(j*2.94,y+.67,n,.12,1.34,4.82,metal(k))
      box(j*2.94,y+1.32,n,.19,.14,4.82,silver)
      if(near)for(let u=-2;u<=2;u++)box(j*2.91,y+.74,n+u,.17,1.25,.12,steel)
     }
     if(near){
      box(j*2.79,y+.59,-1.91,.28,1.18,.32,coal)
      box(j*2.79,y+1.23,-1.91,.22,.14,.26,m.bright)
      for(let f=0;f<48;f++)box(j*2.69,y+.056,-6.76+.284*f,.28,.014,.034,0xffd471)
      // Fare readers and stainless service cabinets, clear of the aisle.
      const x=j*2.26
      box(x,y+.61,-5.11,.45,1.22,1.09,beam)
      box(x,y+1.24,-5.11,.49,.089,1.12,silver)
      box(x,y+1.33,-5.43,.291,.2,.31,ink,0,.3)
      box(x,y+1.427,-5.51,.222,.04,.15,0x4ac2bb,0,.3)
      box(x,y+1.027,-4.56,.082,.091,.022,0x8ac67e)
      box(x,y+.511,-4.54,.304,.6,.018,0x899798)
      box(x,y+.6,-4.52,.22,.04,.021,0x2a3133)
      box(j*2.34,y+.47,5.02,.78,.32,2.58,brown)
      for(const l of S)box(j*2.34,y+.2,5.02+l*.95,.71,.36,.089,coal)
      for(let l=0;l<5;l++)box(j*2.34,y+.64,4.067+l*.477,.784,.04,.439,0x956c49)
     }
    }
    box(0,y+3.44,-6.2,5.77,.88,.22,ink)
    m.plaque(k,m.admit,0,y+3.44,-6.326,4.93,.8,PI)
    m.plaque(k,m.leave,0,y+3.44,-6.074,4.96,.8,0)
    for(const j of S)box(j*2.76,y+5.89,-6.2,.14,4.63,.14,steel)
    if(near){
     box(0,y+4.37,-6.2,6.81,.952,.22,ink)
     m.plaque(k,i?m.city:m.isle,0,y+4.37,-6.073,6.68,.854,0)
     for(let n=0;n<=16;n++){
      const a=y+.29+n*.465
      box(0,a,7.3,19.07,.024,.02,0x46545a)
     }
    }
   }
   const H=y-p.bottom,D=p.n*.3
   if(near){
    for(let n=0;n<p.n;n++){
     const q=7.35+n*.3,f=y-H*(n+.5)/p.n
     box(0,f-.13,-q,3.95,.26,.306,0x999fa0)
     box(0,f+.009,-q-.127,3.94,.02,.045,n%5===0?amber:silver)
    }
   }else box(0,y-H*.5-.14,-7.2-D*.5,3.94,.27,hypot(D,H),steel,0,-atan2(H,D))
   for(const j of S){
    const x=1.96*j
    rod(x,y-.22,-7.2,x,p.bottom-.22,-p.end,.23,coal,4)
    if(!far){
     rod(x,y+1.06,-7.2,x,p.bottom+1.06,-p.end,.082,silver,6)
     rod(x,y+.53,-7.2,x,p.bottom+.53,-p.end,.049,steel,4)
     const n=ceil(D/.92)
     for(let l=0;l<=n;l++)box(x,mix(y,p.bottom,l/n)+.44,-7.2-D*l/n,.092,1.32,.092,steel)
    }
   }
   // Glass elevator shafts and their steel edge frame at Second Avenue.
   if(i===0)for(const j of S){
    const x=j*8.39
    box(x,h+5.28,-8.86,3.17,10.84,3.5,0x41606b)
    box(x,h+10.74,-8.86,3.48,.27,3.74,silver)
    if(!far){
     for(const a of S)for(const b of S)box(x+1.53*a,h+5.28,-8.86+1.68*b,.24,10.84,.21,steel)
     for(let v=0;v<=6;v++)box(x,h+.5+v*1.63,-8.86,3.21,.133,3.55,silver)
     box(x,h+1.31,-10.68,1.89,2.64,.18,coal)
     box(x,h+1.25,-10.8,1.69,2.47,.1,0x9aa3a8)
     box(x,h+1.25,-10.86,.029,2.47,.02,ink)
    }
   }
  })
 }
 function metal(k){return k.mat(0x465e68,.62,.25)}
 function pylon(k,s,lod,m){
  const far=lod===2,near=!lod,base=ground(k,0,s),y=floor(s)+H,z=C-s,{box,rod}=k
  box(0,base-.67,z,4.4,3.06,4.5,concrete)
  const n=far?4:ceil((y-base)/5.1),step=(y-base-2.4)/n
  const width=t=>mix(2,1.21,t)
  for(const j of S)for(const d of S){
   const a=width(0),b=width(1)
   rod(a*j,base,z+a*d,b*j,y-2.4,z+b*d,.36,beam,4)
   if(!far)for(let i=0;i<n;i++){
    const t=width(i/n),u=width((i+1)/n),a=base+i*step,b=a+step
    rod(j*t,a,z+t*d,-j*u,b,z+u*d,.113,steel,4)
    rod(j*t,a,z+t*d,j*u,b,z-u*d,.11,steel,4)
    if(j>0)box(0,a,z+t*d,2*t,.19,.22,beam)
    if(d>0)box(j*t,a,z,.22,.19,2*t,beam)
   }
  }
  box(0,y-1.16,z,2.97,3.2,3.05,steel)
  box(0,y+1.23,z,17.37,1.12,4.03,beam)
  box(0,y+1.86,z,17.57,.19,4.42,silver)
  for(const j of S){
   for(const q of S){
    const x=j*track+q*2.15
    box(x,y+.51,z,.55,.58,7.76,0x7d8484)
    if(!far)for(let n=-3;n<=3;n++)box(x,y+.16,z+n,.41,.34,.39,coal)
   }
   if(!far){
    box(j*7.75,y+2.36,z,.36,1.04,.36,coal)
    box(j*7.75,y+2.91,z,.41,.25,.41,m.rear)
    for(const d of S){
     rod(j*1.34,y+.5,z+d*1.38,j*7.71,y+1.71,z+d*1.74,.22,steel,4)
     box(0,y+3.13,z+d*2.03,17.03,.06,.06,silver)
     if(near)for(let f=-8;f<=8;f++)box(f,y+2.51,z+d*2.03,.067,1.2,.067,steel)
    }
   }
  }
 }

 function build(k,b,lod=0){
  setup(k)
  const far=lod===2,m=far?null:palette(k)
  k.group(b.x,0,b.z,b.ry,()=>{
   for(const s of pylons)pylon(k,s,lod,m)
   for(const i of [0,1])terminal(k,i,lod,m)
   const r=[0,6,...pylons,L-6,L]
   const points=[0]
   for(let j=1;j<r.length;j++){
    const a=r[j-1],b=r[j],n=ceil((b-a)/(far?55:lod?25:11))
    for(let i=1;i<=n;i++)points.push(mix(a,b,i/n))
   }
   for(const j of S)for(const off of (far?[0]:[-2.15,0,2.15])){
    const x=j*track+off,c=off?0x4b5054:0x24292d
    for(let n=1;n<points.length;n++){
     const a=points[n-1],b=points[n]
     k.rod(x,floor(a)+H,C-a,x,floor(b)+H,C-b,far?.168:lod?.089:off?.062:.047,c,4)
    }
   }
  })
 }
 function cabin(k,m,side){
  const {box,rod}=k,doors=[],id=side>0?0:1
  let head
  const car=k.inGroup('Roosevelt Island · carriage '+(id+1),()=>{
   // Silver belly, wraparound red skirt, dark pinstripe and flush glazing.
   box(0,-.152,0,4.13,.27,9.69,wine)
   box(0,-.294,0,3.43,.19,8.74,ink)
   box(0,-.016,0,4.165,.033,9.72,m.tread)
   box(0,3.16,0,4.19,.17,9.8,red)
   box(0,3.3,0,3.84,.14,9.55,silver)
   box(0,3.02,0,4.1,.12,9.59,ivory)
   box(0,2.924,0,1.15,.078,9.48,silver)
   for(let j=-7;j<=7;j++){
    box(0,2.884,j*.596,.84,.019,.392,0xc5c7bc)
    for(let n=-2;n<=2;n++)box(0,2.868,j*.596+n*.061,.71,.015,.024,0x596163)
   }
   for(const j of S){
    const x=j*2.043
    box(x,2.91,0,.126,.34,9.57,red)
    box(x,2.741,0,.137,.093,9.6,ink)
    box(j*1.42,2.93,0,.21,.074,8.73,m.bright)
    box(j*.96,.011,0,.033,.018,9.56,steel)
    box(j*1.948,.012,0,.14,.022,2.64,amber)
    box(j*2.104,.155,0,.049,.043,9.36,white)
    box(j*2.109,2.934,0,.027,.051,9.37,white)
    for(let i=0;i<7;i++){
     const z=-3.75+1.25*i
     rod(j*.94,2.51,z,j*.94,2.944,z,.042,steel,6)
     if(i===3)continue
     rod(j*.94,2.53,z+.285,j*.94,2.252,z+.285,.023,ink,5)
     rod(j*.94,2.27,z+.285,j*.94,2.12,z+.201,.026,amber,6)
     rod(j*.94,2.27,z+.285,j*.94,2.12,z+.37,.026,amber,6)
     rod(j*.94,2.12,z+.197,j*.94,2.12,z+.374,.026,amber,6)
    }
    for(const d of S){
     const z=d*3.06
     box(x,.268,z,.136,.534,3.54,red)
     box(x,.584,z,.154,.091,3.54,ink)
     box(x,1.66,z,.041,2.11,3.45,m.glass)
     // Inside handrail, narrow upholstered seats at each corner.
     rod(x*.939,.873,d*1.3,x*.939,.873,d*4.75,.037,silver,8)
     box(j*1.68,.34,3.74*d,.594,.144,1.54,ink)
     box(j*1.68,.19,3.74*d,.391,.325,1.45,coal)
     for(const a of [-1,0,1]){
      const v=3.74*d+a*.509
      box(j*1.68,.433,v,.55,.144,.486,0x39505e)
      box(j*1.9,.785,v,.094,.647,.486,0x455d68,0,0,-j*.132)
      rod(j*1.411,.436,v-.223,j*1.411,.436,v+.223,.073,0x415565,8)
     }
     for(const a of S){
      const v=3.74*d+a*.796
      rod(j*1.43,.31,v,j*1.43,.697,v,.036,silver,6)
      rod(j*1.43,.697,v,j*1.918,.697,v,.036,silver,6)
     }
     rod(x*.956,.18,1.48*d,x*.956,2.88,1.48*d,.049,amber,8)
     for(const v of [1.287,3.16,4.814])box(x,1.678,d*v,.119,2.295,v>4?.225:.096,ink)
     box(x,.58,4.79*d,.193,1.267,.14,red)
     box(x,2.735,4.79*d,.207,.646,.14,red)
     box(x,1.677,4.84*d,.217,1.742,.153,ink)
     box(x*.978,1.756,4.79*d,.093,1.94,.084,silver)
     if(d===1)m.plaque(k,m.logo,j*2.119,.265,z,3.12,.438,j*PI*.5)
    }
    if(j===side){
     box(x,.268,0,.138,.532,2.61,red)
     box(x,.585,0,.15,.094,2.61,ink)
     box(x,1.653,0,.052,2.14,2.51,m.glass)
     box(x,1.676,0,.11,2.187,.097,ink)
     rod(x*.939,.873,-1.32,x*.939,.873,1.32,.037,silver,8)
    }else{
     for(const d of S)doors.push({dir:d,mesh:k.inGroup('Sliding cab door',()=>{
      const z=.636*d
      box(x,.271,z,.137,.538,1.272,red)
      box(x,.588,z,.149,.103,1.272,ink)
      box(x,1.65,z,.052,2.088,1.17,m.glass)
      for(const u of S)box(x,1.389,z+.596*u,.13,2.728,.082,ink)
      box(x,1.067,z,.153,.073,1.181,steel)
      box(x*.94,1.068,z,.114,.074,1.182,amber)
     })})
    }
    // End glazing leaves an unobstructed view of the island or Manhattan.
    const z=j*4.851
    box(0,.29,z,4.03,.556,.103,red)
    box(0,.598,z,4.085,.114,.117,ink)
    box(0,1.67,z,3.998,2.085,.06,m.glass)
    box(0,2.92,z,4.081,.33,.106,red)
    box(0,2.721,z,4.107,.086,.132,ink)
    box(0,1.326,z-j*.051,4.021,.019,.031,silver)
    rod(-1.96,.88,z-j*.114,1.96,.88,z-j*.114,.041,silver)
    m.plaque(k,m.numbers[id],0,.29,z+j*.058,1.75,.42,j===1?0:PI)
    box(0,2.776,z-j*.13,2.47,.311,.119,ink)
    m.plaque(k,j>0?m.city:m.isle,0,2.776,z-j*.195,2.334,.286,j===1?PI:0)
    for(const n of S){
     box(n*1.68,2.548,z-j*.11,.255,.155,.033,red)
     box(n*1.68,2.548,z-j*.138,.166,.042,.031,white)
     rod(n*1.316,.88,z-j*.115,n*1.316,.055,z-j*.217,.039,silver,7)
    }
    for(const d of S){
     box(d*1.66,.265,z+j*.072,.217,.162,.052,d>0?m.rear:m.bright)
     box(d*1.325,1.671,z,.071,2.083,.114,ink)
     rod(d*.94,2.51,-4.56,d*.94,2.51,4.56,.034,silver,6)
     rod(d*.94,0,j*2.66,d*.94,2.94,j*2.66,.052,amber,7)
    }
    // Suspension arms straddle the roof while the bogie follows cable pitch.
    box(0,3.47,1.91*j,2.74,.29,.52,coal)
    rod(0,3.47,1.91*j,0,6.03,.15*j,.18,steel,5)
    for(const d of S)rod(1.13*d,3.51,1.91*j,.56*d,5.92,.15*j,.098,silver,4)
    box(j*.54,3.56,j*3.68,1.23,.34,1.32,steel)
    for(let i=-4;i<=4;i++)box(j*.54,3.75,j*3.68+i*.122,1,.028,.045,coal)
   }
   head=k.inGroup('Running gear',()=>{
    box(0,-.42,0,4.75,.32,.85,coal)
    for(const j of S){
     box(j*2.15,-.35,0,.38,.29,4.33,steel)
     for(let n=-3;n<=3;n++)rod(j*2.15-.09,-.15,n*.59,j*2.15+.09,-.15,n*.59,.156,ink,8)
    }
   })
  })
  // The city only refreshes the main sun shadow when a static tile changes.
  // Do not leave a frozen, suspended carriage silhouette on the road.
  car.traverse(o=>{if(o.isMesh)o.castShadow=false})
  return {car,head,side,doors}
 }
 function proxy(k,side){
  const mesh=k.inGroup('Roosevelt Island · distant cab',()=>{
   k.box(0,.18,0,4.19,.85,9.89,red)
   k.box(0,1.68,0,4.13,2.17,9.76,0x21363f)
   k.box(0,2.95,0,4.2,.46,9.89,red)
   k.box(0,3.25,0,3.88,.15,9.56,silver)
   for(const j of S){
    k.rod(0,3.26,1.96*j,0,6.05,.15*j,.18,steel,4)
    k.box(2.08*j,1.68,0,.121,2.16,.123,ink)
   }
   k.box(0,6.21,0,4.43,.43,.75,ink)
  })
  mesh.traverse(o=>{if(o.isMesh)o.castShadow=false})
  return {mesh,side}
 }
 // Split the independent lines into opposing trips with a configurable
 // 7½ or 15 minute timetable. An interactive trip overrides the phase.
 function cruise(t){
  const a=.114,b=sat(t)
  return (b<a?b*b/(2*a):b>1-a?1-a-(1-b)*(1-b)/(2*a):b-.5*a)/(1-a)
 }
 function controller(k){
  setup(k)
  const cars=[],nearby=stops.map(p=>world(0,0,p.s)),seat=new k.T.Vector3()
  const interval=k.tramOffPeak?900:450
  let offset=-18,ride=null,clock=0
  function pose(q,s,open){
   const p=world(q.side*track,floor(s),s)
   const e=k.eye||k.camera?.position
   const close=!e||hypot(e.x-p.x,e.y-p.y,e.z-p.z)<(q.car?.visible?262:232)||ride&&cars[ride.car]===q
   q.mesh.visible=!close
   if(!close){
    if(q.car)q.car.visible=false
    q.mesh.position.set(p.x,p.y,p.z);q.mesh.rotation.y=ry
    return
   }
   if(!q.car)Object.assign(q,cabin(k,palette(k),q.side))
   q.car.visible=true
   // A few tenths of a degree of suspension movement with the track
   // carriage as pivot. Stop the sway during the final approach.
   const motion=ease(min(s,L-s)/29),roll=motion*.0053*sin(clock*1.21+q.side)
   const pitch=motion*(.0033*sin(clock*1.44-q.side)+.0017*cos(clock*.79))
   const a=H*sin(roll),b=-H*sin(pitch)*cos(roll)
   q.car.position.set(p.x+co*a+si*b,p.y+H*(1-cos(pitch)*cos(roll)),p.z-si*a+co*b)
   q.car.rotation.set(pitch,ry,roll,'YXZ')
   q.head.position.y=H
   q.head.rotation.set(atan2(floor(s+1.95)-floor(s-1.95),3.9)-pitch,0,-roll,'ZXY')
   for(const d of q.doors){
    d.mesh.position.z=d.dir*open*1.21
    d.mesh.position.x=q.side*open*.153
   }
  }
  function near(x,z,r=18){
   for(const [i,p] of nearby.entries())if((x-p.x)**2+(z-p.z)**2<=r*r)return i
   return -1
  }
  function phase(time){
   const u=((time+offset)%(interval*2)+interval*2)%(interval*2)
   const f=u%interval,t=cruise(f/180)
   return {progress:u>=interval?1-t:t,open:ease((f-180)/2.5)*ease((interval-f)/2.5)}
  }
  function board(station,time=clock,duration=52){
   if(ride||!(station===0||station===1))return false
   const pos=phase(time).progress
   ride={start:time,duration:max(8,Number(duration)||52),station,car:abs(station-pos)<.5?0:1}
   return true
  }
  function route(s,time,finish=false){
   const n=ride.car===0?s:1-s
   if(finish)offset=(n>.5?180:interval+180)+3-time
   return n
  }
  function exit(){
   if(!ride)return null
   const {start,duration,station}=ride
   const target=clock>=start+duration*.5?1-station:station
   route(target,clock,true)
   ride=null
   return {...stations(target),arrived:true}
  }
  function update(time){
   clock=time
   const e=k.eye||k.camera?.position
   const active=ride||!e||hypot(e.x-cx,e.z-cz)<2100
   if(!active){for(const q of cars){q.mesh.visible=false;if(q.car)q.car.visible=false}return null}
   if(!cars.length)cars.push(proxy(k,1),proxy(k,-1))
   let {progress,open}=phase(time),out=null
   if(ride){
    const {start,duration,station,car}=ride,t=max(0,time-start)
    const move=cruise((t-2.1)/(duration-4.2))
    const s=mix(station,1-station,move)
    progress=route(s,time,t>=duration)
    open=ease(1-t/1.88)+ease(1-(duration-t)/1.88)
    if(t>=duration){
     out={...stations(1-station),arrived:true}
     ride=null
    }else{
     const index=station===0?1:-1
     const q=s*L
     out=world(cars[car].side*track,floor(q)+1.59,q+index*1.09,-ry-(station?PI:0),-.135)
     out.station=station;out.arrived=false;out.progress=move
    }
   }
   for(let i=0;i<2;i++){
    const q=cars[i]
    pose(q,(i===0?progress:1-progress)*L,open)
   }
   if(out&&!out.arrived){
    const car=cars[ride.car].car
    seat.set(0,1.59,ride.station?1.09:-1.09).applyQuaternion(car.quaternion).add(car.position)
    out.x=seat.x;out.y=seat.y;out.z=seat.z
   }
   return out
  }
  function cameras(){
   // External river view faces south across the cables toward the bridge.
   return {manhattan:stations(0),island:stations(1),midspan:world(-71,floor(673)+16.3,673,-ry+PI*.5,-.23)}
  }
  return {update,board,exit,near,cameras,get riding(){return !!ride},
   get rainCabin(){return ride?cars[ride.car]?.car:null},
   destroy(){
    ride=null
    for(const q of cars)for(const o of [q.car,q.mesh])if(o){o.removeFromParent();o.traverse(o=>o.geometry?.dispose())}
    cars.length=0
   }}
 }
 window.Landmarks||={}
 const bins=['1089287','1089267']
 window.Landmarks.tram={bins,ignoreBins:bins,absoluteY:true,lon:-73.959161504961,lat:40.759259463279,
  north:116.93677225,w:31,depth:L+33,h:87,build,walk,block}
 window.CityTram=controller
})()
