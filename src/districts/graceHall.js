// W. R. Grace Building on West 42nd Street. The public hall origin is
// on the centerline of the broad GRACE band. See research/graceHall.md.
;(()=>{
'use strict'
const {sin,cos,hypot,abs,atan2,floor,max,min,PI}=Math,H=PI*.5,tau=2*PI
const X=-586.88056799,Z=-3820.26287595,A=.06274657314,Y=21.922
const sides=[-1,1],span=9.112,gate=-2.601
const steel=0xa39e94,bronze=0x82654b,brass=0xbf9153,iron=0x474342,black=0x191a1b,
      caramel=0xb57e46,cream=0xd9c6ac,umber=0x704d37,dark=0x292729,pink=0xc87388
const wall=[[-32.421,-57.445],[-2.15,-57.593],[32.648,-57.644],[32.649,-44.404],
 [36.79,-44.461],[36.885,-3.641],[32.31,-3.625],[32.31,0],
 [31.731,0],[31.731,gate],[4.447,gate],[4.447,-17.852],
 [-13.554,-17.852],[-13.554,gate],[-31.89,gate],[-31.89,.003],
 [-32.252,.003],[-32.278,-12.334],[-35.006,-12.345],[-35.006,-22.756],[-32.304,-22.767]]
const sofa=[[-5.35,-6.171,1.779,1.551,.961],[-8.662,-12.173,1.645,-.168,1.208]]
const seats=[]
for(const [x,z,r,a,d] of sofa)for(let i of [-1,0,1]){
  const t=a+i*d*.756
  seats.push([x+r*sin(t),z+r*cos(t),t+PI,Y+.474])
}
function walk(x,z){
 if(z>1.772||z< -17.91||x< -35.001||x>36.819)return null
 if(z>=-.016)return Y
 if(z>=gate-.197&&x>=-32.227&&x<=32.348)return Y
 if(x> -13.559&&x<4.454)return Y
 return null
}
function block(x,z){
 if(x< -32.8||x>32.8||z>1.12||z< -18.014)return false
 if(z>gate-.179){
    // Each support leans back into the arcade. Evaluate near shoulder
    // height to keep narrow, real openings between the piers.
    const dx=abs((x/span-Math.round(x/span))*span)-span*.5
    if(abs(dx)<.543&&z> -1.606&&z<.25)return true
    if(abs(z-gate)<.173&&x>=-13.61&&x<=4.516&&abs(x)>1.021)return true
    return false
 }
 if(x< -13.624||x>4.619)return false
 if(z>gate-2.146&&abs(abs(x)-1.12)<.143)return true
 if(z>gate-2.171&&hypot(x+span,z+3.699)<1.174)return true
 if(x< -10.943&&x> -12.219&&z> -11.675&&z< -5.721)return true
 if(x> -1.886&&x<1.367&&z> -13.635&&z< -11.323)return true
 if(z< -15.894)return true
 if(x< -12.972||x>3.935)return true
 for(const [u,v,r,a,d] of sofa){
    const X=x-u,Z=z-v,delta=hypot(X,Z)
    if(delta<.526)return true
    if(abs(delta-r)<.519&&X*sin(a)+Z*cos(a)>delta*cos(d+.133))return true
 }
 return false
}
const cache=new WeakMap()
function palette(k){
 if(cache.has(k))return cache.get(k)
 const {T}=k,m={
   glow:new T.MeshBasicMaterial({color:0xffedc2}),
   glass:k.finish('shopglass'),metal:k.finish('bronze'),steel:k.finish('steel'),
   smoke:k.finish('smoke'),cap:k.finish('limestone')
 }
 m.glow.name='Grace · warm cove'
 m.cushion=new T.MeshStandardMaterial({color:0x68554b,roughness:.734,emissive:0x291f1b})
 m.cushion.name='Grace · upholstery'
 m.rose=new T.MeshStandardMaterial({color:0xa67b5a,roughness:.253,metalness:.4,emissive:0x553b27})
 m.rose.name='Grace · polished bronze'
 cache.set(k,m)
 return m
}


function limestone(k,m){
 if(m.stone)return
 const {T}=k,r=k.rng(1174)
 const edge=k.eco?128:256
 const map=k.tex(edge,edge,(c,w,h)=>{
   const gradient=c.createLinearGradient(0,0,w,0)
   for(let j=0;j<=24;j++){
     const v=212+(j===24||!j?0:floor(r()*21)-10)
     gradient.addColorStop(j/24,'rgb('+v+','+(v-11)+','+(v-24)+')')
   }
   c.fillStyle=gradient;c.fillRect(0,0,w,h)
   // Batch the vein colours and stroke widths into eight paths.
   for(let i=0;i<8;i++){
      c.strokeStyle=i&1?'#7c664420':'#fcf9df3b'
      c.lineWidth=.22+(i>>1)*.259
      c.beginPath()
      for(let j=0;j<(k.eco?119:310);j++){
         const x=w*r(),y=1.7*h*r()-.71*h,d=r()*r()*h
         c.moveTo(x,y)
         c.bezierCurveTo(x+1.284*r(),y+.45*d,x-.932*r(),y+.72*d,x,y+d)
      }
      c.stroke()
   }
   for(let i=0;i<(k.eco?143:450);i++){
      c.fillStyle=i%4?'#66523f37':'#f7e8cb44'
      c.fillRect(w*r(),h*r(),.492+.613*r(),.48+1.766*r())
   }
   c.fillStyle='#6f60574e'
   for(let j=0;j<2;j++)c.fillRect(j*w*.5,0,.906,h)
   c.fillRect(0,0,w,.823)
 })
 map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(.396,.654)
 m.stone=new T.MeshStandardMaterial({map,roughness:.583,emissiveMap:map,emissive:0x443b2f})
 m.stone.name='Grace · filled travertine'
 m.hall=new T.MeshStandardMaterial({map,roughness:.366,emissiveMap:map,emissive:0x987258})
 m.hall.name='Grace · warm lobby panels'
 m.floor=new T.MeshStandardMaterial({map,roughness:.215,metalness:.181,emissiveMap:map,emissive:0xa18069})
 m.floor.name='Grace · polished floor'
 const wash=k.tex(128,128,(c,w,h)=>{
   const g=c.createLinearGradient(0,0,w,0)
   for(let [a,b] of [[0,'#fff7d3'],[.081,'#f5dfbb'],[.295,'#e0c7a6'],[.5,'#ccb399']]){
     g.addColorStop(a,b);if(a<.5)g.addColorStop(1-a,b)
   }
   c.fillStyle=g;c.fillRect(0,0,w,h)
 })
 m.ceiling=new T.MeshBasicMaterial({map:wash})
 m.ceiling.name='Grace · recessed illumination'
}
function graphics(k,m){
 if(m.cards)return
 const {T}=k
 const sheet=k.tex(1024,512,c=>{
   const fill=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
   const text=(s,x,y,font,color)=>{
      c.font=font;c.fillStyle=color;c.textAlign='center';c.textBaseline='middle';c.fillText(s,x,y)
   }
   c.clearRect(0,0,1024,512)
   text('1114  AVENUE  OF  THE  AMERICAS',512,51,'bold 49px Arial','#eddfce')
   text('JOE & THE JUICE',256,147,'bold 47px Arial','#fff1e8')
   text('IDBBANK',768,149,'bold 61px Arial','#fff7eb')
   fill(0,192,1024,96,'#35281c')
   text('G A B R I E L    K R E U T H E R',512,243,'55px Georgia','#edd8b8')
   fill(0,288,1024,224,'#e7e3dc')
   const r=k.rng(6613)
   // A new four-panel graphic installation. Abstract shapes retain
   // the alternating colour fields seen behind the reception desk.
   for(let j=0;j<4;j++){
      const x=96+j*192
      c.save();c.translate(x,395)
      fill(-72,-93,144,186,['#172952','#be3a39','#5e2344','#5a3029'][j])
      c.beginPath();c.rect(-72,-93,144,186);c.clip()
      for(let q=0;q<94;q++){
         const angle=q*.027+iAngle(j)
         c.strokeStyle=q%5?'#f5e2caaf':'#f0c9acbb';c.lineWidth=.65+2*r()
         c.beginPath();c.moveTo(q-64,-94)
         c.bezierCurveTo(-78*sin(angle),-43+87*r(),47*cos(angle),33+r()*40,q-43,78*sin(angle))
         c.stroke()
      }
      c.restore()
   }
   function iAngle(j){return j*1.18}
   for(let j=0;j<3;j++){
      const x=775+j*81
      fill(x,296,75,96,'#382922')
      text(['COFFEE','JUICES','SHAKES'][j],x+38,309,'bold 11px Arial','#f5d59a')
      for(let l=0;l<6;l++){
          fill(x+8,321+l*11,26+r()*17,1.9,'#ded4c5')
          fill(x+58,321+l*11,10,1.9,'#e6dbcb')
      }
   }
   fill(773,398,251,114,'#2a2726')
   text('S T K',899,456,'65px Georgia','#eadac0')
 })
 const rects=[[4,6,1016,83],[3,103,506,82],[516,103,503,82],[4,198,1016,83]]
 for(let i=0;i<4;i++)rects.push([3+i*192,291,186,211])
 rects.push([775,296,242,95],[779,402,241,104])
 m.cards=rects.map(([x,y,w,h])=>{
    const g=new T.PlaneGeometry(),uv=g.attributes.uv
    for(let j=0;j<4;j++)uv.setXY(j,(x+w*uv.getX(j))/1024,1-(y+h*(1-uv.getY(j)))/512)
    return g
 })
 m.tag=new T.MeshStandardMaterial({map:sheet,emissiveMap:sheet,emissive:0xccad8c,alphaTest:.36,roughness:.47})
 m.tag.name='Grace · front signs and graphic panels'
}
function plate(k,m,i,x,y,z,w,h,a=0){
 const M=new k.T.Matrix4().makeRotationY(a).scale(new k.T.Vector3(w,h,1)).setPosition(x,y,z)
 k.add(m.cards[i],m.tag,M)
}

// A satin bronze lining reflects the room and a row of downlights.
// Work in the measured lobby frame. This bounded reflection stays
// local to the glass and stone and doesn't require camera passes.
function gloss(k,m){
 if(k.eco||m.floor.userData.grace)return
 const floor=m.floor
 floor.userData.grace=true
 floor.customProgramCacheKey=()=>'Grace reception 3'
 floor.onBeforeCompile=s=>{
   s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
     vec3 ghP=cameraPosition-vViewPosition*mat3(viewMatrix);
     mat3 ghBasis=mat3(.9980321,0.,.0627054, 0.,1.,0., -.0627054,0.,.9980321);
     vec3 ghO=ghBasis*(ghP-vec3(-586.88057,21.922,-3820.26288))+vec3(4.512,0.,9.323);
     vec3 ghD=ghBasis*normalize(ghP-cameraPosition);
     bool ghFloor=ghO.y<.041;
     if(ghFloor)ghD.y*=-1.;
     else if(ghO.z< -6.55)ghD.z*=-1.;
     else ghD.x*=-1.;
     vec3 ghBox=vec3(8.781,4.438,6.746);
     vec3 ghTimes=(ghBox-ghO*sign(ghD))/max(abs(ghD),vec3(.001));
     float ghAlong=min(ghTimes.x,min(ghTimes.y,ghTimes.z));
     vec3 ghHit=ghO+ghD*max(ghAlong,0.);
     vec3 ghHue=mix(vec3(.452,.353,.264),vec3(.826,.721,.596),smoothstep(1.,4.5,ghHit.y));
     float ghLights=smoothstep(4.19,4.437,ghHit.y);
     vec2 ghCell=fract((ghHit.xz-vec2(.016,0.))/(vec2(1.72,1.803))+.5)-.5;
     ghHue+=vec3(.88,.727,.538)*ghLights*(.284+1.181*(1.-smoothstep(.011,.129,length(ghCell))));
     vec3 ghSky=mix(vec3(.281,.36,.294),vec3(.781,.917,1.245),smoothstep(.737,3.06,ghHit.y));
     ghSky*=.486+.573*smoothstep(.027,.148,abs(fract(ghHit.x*.656+.5)-.5));
     ghHue=mix(ghHue,ghSky,smoothstep(6.446,6.744,ghHit.z));
     // The four framed graphics opposite the polished metal return.
     float ghOnWall=1.-smoothstep(-8.78,-8.494,ghHit.x);
     float ghSpine=abs(fract((ghHit.z-.494)*.88)-.5);
     float ghPrint=(1.-smoothstep(.251,.452,ghSpine))*(1.-smoothstep(.381,.576,abs(ghHit.y-2.431)));
     float ghRow=ghOnWall*(1.-smoothstep(1.94,2.16,abs(ghHit.z-.494)));
     ghHue=mix(ghHue,vec3(.152,.055,.065),ghRow*ghPrint);
     float ghV=clamp((ghHit.y+.91)*.681,0.,1.);
     ghHue*=.667+.333*ghV;
     if(ghFloor){
       vec2 d1=ghO.xz-vec2(-.838,3.152),d2=ghO.xz-vec2(-4.15,-2.85);
       float ghA=.914+.086*smoothstep(.481,2.681,min(length(d1),length(d2)));
       float ghSeat1=(1.-smoothstep(.313,.711,abs(length(d1)-1.779)))*smoothstep(.625,1.517,d1.x);
       float ghSeat2=(1.-smoothstep(.313,.718,abs(length(d2)-1.645)))*smoothstep(.317,1.011,d2.y-d2.x*.137);
       float ghFeet=1.-smoothstep(.104,.486,min(length(d1),length(d2)));
       ghA*=1.-.371*max(max(ghSeat1,ghSeat2),ghFeet);
       ghA*=.632+.368*smoothstep(.145,.781,length(max(vec2(0.),abs(ghO.xz-vec2(-6.996,.631))-vec2(.417,2.886))));
       ghA*=.786+.214*smoothstep(0.,1.121,min(8.673-abs(ghO.x),6.724+ghO.z));
       ghA*=.625+.375*smoothstep(.258,1.314,length((ghO.xz-vec2(4.247,-3.194))*vec2(.688,1.292)));
       float ghF=.071+.209*pow(clamp(1.-ghD.y,0.,1.),3.);
       outgoingLight=(outgoingLight*vec3(.919,.812,.732)+ghHue*ghF)*ghA;
     }else{
       outgoingLight=mix(outgoingLight*vec3(.946,.884,.819),ghHue,.365);
       outgoingLight*=.796+.205*smoothstep(0.,.765,ghO.y);
     }
     #include <opaque_fragment>
   `)
 }
}


function graceSign(k){
 k.group(.052,5.861,.156,0,()=>{
   const B=(x,y,z,w,h,d,m,a,b,c)=>k.box(x*2.151,y*2.151,z,w*2.151,h*2.151,d*1.447,m,a,b,c)

  const stroke=(x,a,X,b)=>{
    const w=hypot(X-x,b-a)
    B((X+x)*.5,(a+b)*.5,0,w+.009,.043,.055,0x201d1b,0,0,atan2(b-a,X-x))
  }
  for(let x of [-.941,.489]){
    for(let j=0;j<13;j++){
      const t=.684+j*.371,T=t+.371
      stroke(x+.198*cos(t),.207*sin(t),x+.198*cos(T),.207*sin(T))
    }
  }
  stroke(-.787,-.135,-.787,-.014)
  stroke(-.787,-.014,-.917,-.014)
  stroke(-.601,-.198,-.601,.199)
  stroke(-.6,.198,-.399,.198)
  stroke(-.398,.198,-.312,.116)
  stroke(-.312,.116,-.312,.072)
  stroke(-.312,.072,-.399,-.013)
  stroke(-.4,-.013,-.598,-.013)
  stroke(-.463,-.017,-.287,-.204)
  for(let t of sides)stroke(t*.184,-.205,0,.209)
  stroke(-.121,-.068,.121,-.068)
  stroke(.786,-.202,.786,.202)
  for(let y of [-.199,0,.199])stroke(.785,y,y===0?1.025:1.064,y)
 })
}
function street(k,m,lod){
 const {box:B,rod:R}=k
 // Actual W42 sidewalk edge is 1.56 m beyond the footprint.
 const x0=-35.001,x1=36.819,n=46
 for(let i=0;i<n;i++){
   const w=(x1-x0)/n,x=x0+(i+.5)*w
   B(x,-.172,-.4315,w,.344,4.407,m.stone)
 }
 B(.01,5.864,-1.467,64.786,2.614,3.137,m.stone)
 B(.015,4.528,-1.38,64.741,.096,2.921,0xc7b59e)
 B(-.013,5.852,-10.614,64.454,2.213,15.346,cream)
 B(-.011,4.613,-10.612,64.351,.317,15.967,m.hall)
 for(let s of sides){
   B(s*32.046,2.092,-10.557,.594,5.316,16.096,m.stone)
   B(s*22.857,1.954,-17.682,18.678,5.117,.31,umber)
   B(s*22.863,.039,-10.351,18.629,.073,15.24,0x927561)
 }
 B(8.913,1.911,-17.658,9.211,5.008,.298,umber)
 B(8.967,.024,-10.375,9.159,.081,15.454,0x928071)
 for(let i=-3;i<=4;i++){
    const x=(i-.5)*span
    B(x,2.176,-1.221,.916,5.153,1.121,m.stone,0,-.327)
    if(lod)continue
    for(let j=0;j<3;j++){
       const y=.284+1.406*j
       B(x,y,-.632+(2.176-y)*.339,.913,.015,.022,0x968875,0,-.327)
    }
    for(let s of sides)B(x+s*.458,2.261,-1.177,.013,4.892,.026,0x978d7e,0,-.327)
 }
 graceSign(k)
 if(lod)return
 for(let i=-3;i<=3;i++){
   const x=i*span
   for(let j=-2;j<=2;j++){
      const u=x+j*1.569
      R(u,4.467,-1.163,u,4.491,-1.163,.122,0x918576,10)
      R(u,4.457,-1.163,u,4.475,-1.163,.079,m.glow,10)
   }
 }
}
function opening(k,m,lod){
 const {box:B,group:G,rod:R,plane:P}=k
 for(let x of [-span,0]){
    const w=span-.035
    G(x,0,gate,0,()=>{
      B(0,2.98,-.017,w,.078,.129,iron)
      B(0,4.383,-.092,w,.113,.236,black)
      // Slim bronze shoes support clear transoms. The central pair of
      // leaves is open. A second entrance has a glass revolving drum.
      for(let s of sides){
         B(s*2.862,.077,-.027,3.293,.141,.112,0x5e5247)
         for(let j=0;j<2;j++){
            const u=1.131+j*1.679
            B(s*u,2.173,-.019,.046,4.311,.103,iron)
            P(s*(u+.837),1.523,-.012,1.617,2.843,m.glass)
            P(s*(u+.837),1.523,-.052,1.617,2.843,m.glass,PI)
            P(s*(u+.837),3.662,-.013,1.618,1.268,m.glass)
            P(s*(u+.837),3.662,-.053,1.618,1.268,m.glass,PI)
         }
         B(s*4.487,2.162,-.026,.079,4.31,.127,black)
         if(x===0){
            B(s*1.097,1.467,-.498,.022,2.852,.994,m.glass)
            B(s*1.094,1.468,-.998,.057,2.878,.064,iron)
            for(let y of [.062,2.861])B(s*1.098,y,-.521,.043,.067,.969,steel)
            R(s*.993,.912,-.894,s*.993,1.663,-.894,.014,m.steel,7)
            if(!lod)for(let y of [.949,1.627])R(s*.993,y,-.894,s*1.104,y,-.894,.012,steel,6)
         }
      }
      P(0,3.662,-.015,2.2,1.279,m.glass)
      P(0,3.662,-.048,2.2,1.279,m.glass,PI)
      plate(k,m,0,0,3.714,.012,2.192,.193)
      if(x===0)return
      G(0,0,-1.086,0,()=>{
         R(0,.012,0,0,.037,0,1.103,iron,22)
         R(0,2.786,0,0,2.919,0,1.122,m.steel,24)
         R(0,.029,0,0,2.82,0,.078,m.steel,9)
         for(let j=0;j<3;j++)G(0,0,0,.27+j*tau/3,()=>{
            B(0,1.422,.554,.014,2.75,1.046,m.glass)
            B(0,1.416,1.076,.042,2.74,.038,m.steel)
            B(0,.959,.559,.059,.039,.991,m.steel)
         })
         for(let s of sides)for(let i=-4;i<=4;i++)G(0,0,0,s*H+i*.199,()=>{
            P(0,1.408,1.087,.218,2.755,m.glass)
            B(.109,1.414,1.089,.011,2.756,.016,steel)
         })
      })
    })
 }
}


function inside(k,m,lod){
 const {group:G,box:B,plane:P,rod:R}=k
 // Recessed floor, real expansion strips, honed reception backdrop
 // and two mirrored wings around the employee elevator access.
 B(-4.541,-.154,-10.054,17.956,.308,14.838,m.floor)
 for(let j=0;j<10;j++){
    const z=-3.308-j*1.423
    B(-13.269,2.195,z,.337,4.502,1.419,m.hall)
    B(-13.079,.049,z,.042,.095,1.413,bronze)
 }
 B(-13.213,2.167,-17.152,.455,4.562,1.473,m.hall)
 B(-4.557,2.143,-17.536,17.971,4.658,.433,m.hall)
 B(4.314,2.193,-10.035,.312,4.518,14.793,m.stone)
 // Warm suspended ceiling. Split into narrow panels with downlights,
 // repeated linear return grilles and small bronze perimeter knife trim.
 P(-4.493,4.432,-10.134,17.819,14.695,m.ceiling,0,H)
 B(-4.516,4.362,-15.98,17.181,.088,.078,brass)
 B(-4.522,4.37,-3.142,17.123,.094,.079,bronze)
 for(let x of [-12.895,3.827]){
    B(x,4.382,-9.526,.078,.091,12.801,bronze)
    B(x,4.334,-9.523,.046,.018,12.745,m.glow)
 }
 for(let side of [0,1])G(side?3.991:-4.434,0,side?-9.454:-16.123,side?-H:0,()=>{
    const n=side?9:12,span=side?1.428:1.458
    for(let i=0;i<n;i++){
       const u=(i+.5-n*.5)*span
       const elevator=side?(i===1||i===5):(i===1||i===2||i===8||i===9)
       if(!elevator){
          B(u,2.23,0,span-.009,4.45,.143,m.floor)
          B(u,.065,.088,span-.012,.126,.039,brass)
          B(u,2.025,.075,span-.012,.009,.011,bronze)
          if(i)B(u-span*.5,2.196,.061,.018,4.37,.047,bronze)
       }else{
          B(u,3.629,-.017,span-.006,1.606,.181,m.rose)
          B(u,2.812,.04,span-.012,.078,.126,brass)
          B(u,1.407,-.103,span-.019,2.807,.128,iron)
          for(let s of sides){
            B(u+s*span*.248,1.392,-.026,span*.484,2.757,.059,m.rose)
            B(u+s*(span*.5-.045),1.366,.034,.089,2.775,.152,brass)
          }
          if(lod)continue
          B(u,2.997,.092,.416,.186,.071,black)
          for(let s of sides)B(u+.025*s,2.993,.137,.064,.012,.019,m.glow,0,0,s*.641)
          B(u+.544,1.099,.133,.076,.254,.028,iron)
          R(u+.544,1.102,.134,u+.544,1.102,.155,.019,m.glow,8)
       }
    }
 })
 // A set of four framed abstract graphics over the desk. Each sits
 // behind a projecting dark frame and a thin, light passepartout.
 for(let i=0;i<4;i++){
    const z=-7.052-1.084*i
    B(-13.058,2.449,z,.079,1.216,1.023,0x493629)
    plate(k,m,i+4,-13.009,2.449,z,.971,1.159,H)
 }
 if(lod)return
 for(let i=-4;i<=4;i++){
   const x=-4.496+1.72*i
   for(let j=-3;j<=3;j++){
      const z=-9.323+1.803*j
      R(x,4.412,z,x,4.437,z,.076,0x9e9382,8)
      R(x,4.405,z,x,4.419,z,.051,m.glow,8)
   }
   if(i%2===0)for(let j=-2;j<=2;j++){
      const z=-9.367+j*2.12
      for(let t of sides)B(x+.053*t,4.419,z,.012,.022,.628,0xb3a28b)
   }
 }
}
function reception(k,m,lod){
 const {box:B,rod:R}=k
 B(-11.454,.036,-8.698,.824,.057,5.607,bronze)
 B(-11.438,.551,-8.698,.894,1.018,5.765,m.hall)
 B(-11.616,1.092,-8.698,1.194,.087,5.787,m.hall)
 B(-11.958,.766,-8.698,.575,.066,5.49,umber)
 for(let s of sides){
   B(-11.589,.58,-8.695+2.929*s,1.242,1.112,.103,m.hall)
   const z=-8.694+1.461*s
   B(-11.938,.999,z,.066,.37,.631,dark)
   B(-11.975,.996,z,.024,.319,.574,0x596b71)
   B(-12.015,.859,z,.052,.161,.089,dark)
   if(lod)continue
   B(-12.128,.812,z,.169,.017,.417,dark)
   B(-12.148,.816,z+.392,.123,.027,.082,iron)
   B(-11.422,1.169,z-.418,.281,.079,.193,iron,0,0,.157)
   B(-11.413,1.207,z-.419,.241,.019,.156,0x84938a,0,0,.157)
 }
 for(let i=0;i<4;i++){
    const z=-10.877+1.432*i
    B(-10.986,.571,z,.008,.981,.007,0xa1866a)
 }
 if(lod)return
 // Brass stem, bud vase and a small spray of seasonal flowers.
 const x=-11.482,z=-6.228
 R(x,1.139,z,x,1.332,z,.092,m.rose,10)
 R(x,1.314,z,x,1.372,z,.049,brass,10)
 for(let i=0;i<11;i++){
    const t=i*2.398,r=.11+.04*sin(i),u=x+r*sin(t),v=z+r*cos(t),y=1.539+.086*cos(i)
    R(x,1.347,z,u,y,v,.004,0x496039,5)
    R(u,y,v,u+.031*sin(t),y+.043,v+.031*cos(t),.037,i%4?cream:0xb47665,6)
 }
}


function seating(k,m,lod){
 const {T,group:G,box:B,rod:R}=k
 const band=(r,a,d,profile,material,n)=>{
   // Extrude a rounded upholstery profile along the actual seating arc.
   const pos=[],uv=[],idx=[],N=profile.length
   for(let i=0;i<=n;i++){
      const t=a+(2*i/n-1)*d
      for(let j=0;j<=N;j++){
         const [v,y]=profile[j%N]
         pos.push((r+v)*sin(t),y,(r+v)*cos(t));uv.push(i/n,j/N)
         if(i<n&&j<N){
            const e=i*(N+1)+j,f=e+N+1
            idx.push(e,e+1,f,e+1,f+1,f)
         }
      }
   }
   for(let offset of [0,n*(N+1)])for(let j=1;j<N-1;j++){
      if(offset)idx.push(offset,offset+j,offset+j+1)
      else idx.push(0,j+1,j)
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   g.setIndex(idx);g.computeVertexNormals()
   k.add(g,material)
 }
 const seat=[[-.381,.262],[-.413,.306],[-.405,.403],[-.379,.449],[-.32,.471],
             [-.08,.478],[.25,.472],[.314,.442],[.333,.383],[.333,.25]]
 const back=[[.185,.389],[.226,.644],[.246,.858],[.262,.892],[.299,.909],
             [.368,.908],[.417,.882],[.427,.841],[.425,.302],[.347,.26]]
 for(let [x,z,r,a,d] of sofa)G(x,0,z,0,()=>{
    band(r,a,d,[[-.304,.073],[-.304,.269],[.361,.269],[.361,.073]],0x282222,lod?12:24)
    const n=lod?1:3
    for(let j=0;j<n;j++){
       const u=a+((j+.5)/n*2-1)*d
       band(r,u,d/n-.0013,seat,m.cushion,lod?12:10)
       band(r,u,d/n-.0018,back,m.cushion,lod?12:10)
    }
    R(0,.008,0,0,.021,0,.237,m.rose,16)
    R(0,.022,0,0,.041,0,.127,m.rose,10)
    R(0,.032,0,0,.393,0,.044,m.rose,10)
    R(0,.373,0,0,.404,0,.464,0x57463a,lod?12:28)
    R(0,.404,0,0,.42,0,.516,0x302e2c,lod?14:32)
    if(lod)return
    for(let s of sides)G(.185*s,0,.046,.108-.175*s,()=>{
       B(0,.433,0,.247,.023,.284,0xd1c6b3)
       B(0,.448,0,.243,.008,.281,0xf1e9da)
       B(0,.453,.034,.184,.006,.154,s>0?0x7f6955:0x374541)
       B(0,.453,-.09,.207,.007,.049,iron)
       for(let j=0;j<4;j++)B(-.064+j*.042,.459,-.091,.026,.006,.032,cream)
    })
 })
}
function sculpture(k,m,lod){
 const {T,group:G,box:B}=k
 // An original looped bronze, sized to the photographed gallery.
 G(-.264,0,-12.53,-.267,()=>{
   B(0,.044,0,2.586,.079,1.622,0x3d332c)
   B(0,.103,0,2.524,.043,1.559,m.rose)
   const N=lod?23:65,M=lod?5:11,pos=[],idx=[]
   for(let i=0;i<=N;i++){
     const t=tau*i/N,w=.197+.111*sin(3*t+.117)
     const u=.759*sin(t)+.157*sin(t*3),v=.423*sin(2*t+.313),y=1.654-1.459*cos(t)
     const a=.763*cos(t)+.471*cos(3*t),b=1.459*sin(t),c=.846*cos(2*t+.313),h=hypot(a,b)
     const U=new T.Vector3(-b/h,a/h,0)
     const V=new T.Vector3(a,b,c).cross(U).normalize()
     for(let j=0;j<M;j++){
       const q=tau*j/M,angle=2*t+.31
       const p=w*1.129*cos(q),f=w*.527*sin(q),A=p*cos(angle)-f*sin(angle),D=p*sin(angle)+f*cos(angle)
       pos.push(u+A*U.x+D*V.x,y+A*U.y+D*V.y,v+A*U.z+D*V.z)
       if(i<N){
         const id=i*M+j,next=i*M+(j+1)%M
         idx.push(id,next,id+M,next,next+M,id+M)
       }
     }
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
   g.setIndex(idx);g.computeVertexNormals()
   k.add(g,m.rose)
   B(.903,.15,.63,.321,.046,.181,bronze,0,.189)
   B(.907,.185,.638,.277,.016,.157,cream,0,.189)
   if(!lod)for(let j=0;j<4;j++)B(.873,.199+.006*j,.679-.029*j,.192,.006,.008,0x867058)
 })
}


function shopWindows(k,m,lod){
 const {box:B,group:G,plane:P,rod:R}=k
 for(let i of [-3,-2,1,2,3]){
    const x=i*span,door=i===-2||i===1||i===3
    G(x,0,gate,0,()=>{
      B(0,4.384,-.047,9.047,.124,.191,iron)
      B(0,2.946,-.018,9.014,.056,.107,0x48352e)
      B(0,.097,-.037,9.019,.167,.167,steel)
      for(let j=-2;j<=2;j++){
         const u=1.803*j
         B(u-.894,2.183,-.021,.042,4.333,.13,0x3a3530)
         P(u,1.542,-.041,1.769,2.735,m.glass)
         P(u,3.651,-.038,1.773,1.306,m.glass)
      }
      B(4.499,2.169,-.034,.044,4.337,.141,iron)
      if(door){
         B(0,1.546,.018,.028,2.744,.082,iron)
         for(let s of sides){
           R(s*.107,.894,.126,s*.107,1.456,.126,.016,m.steel,8)
           for(let y of [.925,1.424])R(s*.107,y,.041,s*.107,y,.126,.014,m.steel,7)
         }
      }
      if(i===-2)plate(k,m,1,0,3.65,.063,2.469,.508)
      if(i===1)plate(k,m,2,0,3.628,.062,1.969,.391)
      if(i===3)plate(k,m,3,-.122,3.158,.074,4.432,.391)
      B(0,2.225,-7.114,9.106,4.613,.214,i<1?umber:bronze)
      B(-4.461,2.177,-3.641,.152,4.551,6.953,i>1?0x604237:cream)
      B(0,4.179,-4.314,8.981,.175,5.988,i>1?bronze:cream)
      if(lod)return
      for(let x of [-3.083,-1.617,.018,1.537,3.063]){
         B(x,4.064,-2.167,.198,.093,.181,dark)
         B(x,4.003,-2.163,.135,.039,.112,m.glow)
         B(x,3.951,-6.732,.216,.096,.166,m.glow)
      }
    })
 }
}
function juice(k,m,lod){
 const {box:B,group:G,rod:R}=k
 G(-2*span,0,gate,0,()=>{
    B(.731,.582,-3.645,6.851,1.014,1.152,0x966247)
    B(.716,1.13,-3.63,6.898,.079,1.229,m.hall)
    B(.702,.952,-3.028,6.811,.043,.064,m.glow)
    B(.954,1.199,-6.31,6.499,1.866,1.411,iron)
    B(.928,2.792,-6.174,5.396,1.461,.121,0x433429)
    plate(k,m,8,.934,2.741,-6.086,5.15,1.251)
    for(let x of [-2.868,2.97]){
       R(x,2.041,-.386,x,2.041,-.249,.543,0x38271e,24)
       R(x,2.041,-.263,x,2.041,-.23,.495,0xe0ab88,24)
       R(x,2.041,-.231,x,2.041,-.208,.373,pink,22)
       if(!lod)plate(k,m,1,x,2.035,-.197,.794,.219)
    }
    if(lod)return
    for(let j=0;j<10;j++){
       let x=-2.109+j*.632
       R(x,.673,-3.072,x,.673,-3.034,.074,0x332522,9)
       const col=[0xb54831,0xda9325,0x619361,0xcea546][j%4]
       for(let n=0;n<3;n++){
          const u=x+.114*n
          R(u,1.164,-3.357,u,1.351,-3.357,.048,col,6)
          R(u,1.309,-3.357,u,1.386,-3.357,.024,cream,6)
       }
    }
    for(let x of [-2.231,1.739,2.313]){
       B(x,1.381,-3.799,.491,.413,.47,dark)
       B(x,1.579,-3.742,.549,.167,.586,steel)
       B(x,1.322,-3.551,.354,.205,.14,black)
       R(x,1.17,-3.364,x,1.412,-3.364,.053,cream,8)
    }
    for(let x of [-3.744,-2.882,1.74,2.881,3.56]){
       R(x,4.068,-3.842,x,3.215,-3.842,.011,iron,5)
       R(x,3.227,-3.842,x,3.112,-3.842,.078,bronze,8)
       R(x,3.111,-3.842,x,3.043,-3.842,.06,m.glow,8)
    }
 })
 // A quieter, unnamed display bay on the west return.
 G(-3*span,0,gate,0,()=>{
    B(.064,2.203,-3.844,8.944,4.389,.131,0x523c2b)
    B(.037,.606,-1.323,7.985,.911,.975,0x714d37)
    B(.049,1.123,-1.338,8.054,.141,1.069,m.hall)
    B(.011,1.211,-1.284,7.819,.036,.859,brass)
    for(let j=-2;j<=2;j++){
       B(j*1.63,2.19,-3.697,1.281,2.815,.11,m.rose)
       B(j*1.63,3.209,-3.535,1.141,.051,.172,m.glow)
       if(!lod)for(let n=-2;n<=2;n++)B(j*1.63+n*.244,1.328,-1.244,.217,.197,.206,n===0?brass:dark)
    }
 })
}
function bank(k,m,lod){
 const {box:B,group:G,rod:R}=k
 G(span,0,gate,0,()=>{
    B(3.672,2.184,-3.821,.266,4.458,6.714,m.hall,0,-.074)
    B(2.135,2.103,-6.648,3.529,4.231,.548,m.hall)
    B(-1.631,.696,-4.403,3.059,1.197,.782,umber)
    B(-1.647,1.321,-4.361,3.231,.113,.928,m.hall)
    B(-1.617,1.075,-3.978,3.049,.021,.041,brass)
    B(-1.863,1.576,-4.526,.729,.379,.093,dark)
    B(-2.082,2.888,-6.916,3.565,1.354,.101,0x272528)
    plate(k,m,2,-2.08,2.85,-6.842,2.551,.569)
    if(lod)return
    for(let i=0;i<8;i++){
       const z=-3.627-.411*i
       B(1.787,.163+.179*i,z,2.424,.191,.419,0xb99a78)
       R(.61,.176+.179*i,z,.61,1.16+.179*i,z,.024,bronze,7)
    }
    R(.61,1.122,-3.508,.61,2.54,-6.733,.029,bronze,8)
    for(let x of [-2.71,-2.227,-1.714])B(x,1.402,-4.02,.161,.039,.231,cream)
 })
}


function restaurant(k,m,lod){
 const {box:B,group:G,rod:R}=k
 const c=0xd7c6bb
 // Reclaimed split timbers, cream tufted banquettes, drop pendants,
 // soft brass, table lamps and white flowers in the restaurant frontage.
 G(22.78,0,gate,0,()=>{
    for(let s of sides)G(s*4.556,0,0,0,()=>{
       B(.069,.389,-4.854,7.457,.514,1.058,c)
       B(.058,.841,-5.206,7.444,.632,.281,c)
       B(.067,1.216,-5.198,7.439,.127,.312,c)
       B(.06,.113,-4.892,7.461,.107,1.012,umber)
       if(!lod)for(let j=0;j<28;j++){
         const x=-3.398+.253*j
         B(x,.939,-5.052,.023,.029,.023,0xad8b7b)
         B(x+.117,1.067,-5.049,.023,.029,.023,0xad8b7b)
       }
       for(let j=-2;j<=2;j++){
          const x=1.605*j
          B(x,2.151,-6.242,.154,4.14,.158,caramel)
          for(let t of sides)B(x+.393*t,3.443,-6.214,.112,1.577,.13,0xb17c48,0,0,-t*.51)
          B(x,1.244,-6.097,.073,2.121,.071,brass)
          R(x,2.242,-6.097,x,2.242,-5.602,.022,bronze,7)
          R(x,2.248,-5.611,x,1.876,-5.611,.118,brass,8)
          R(x,2.201,-5.606,x,1.924,-5.606,.122,m.glow,8)
       }
       for(let j=-1;j<=1;j++){
          const x=j*2.264+.152
          R(x,.083,-3.98,x,.81,-3.98,.064,brass,8)
          R(x,.799,-3.98,x,.863,-3.98,.614,cream,lod?8:16)
          R(x,.861,-3.98,x,.874,-3.98,.594,0xe2d8ca,lod?8:14)
          B(x,.473,-3.091,.625,.138,.654,c)
          B(x,.707,-2.863,.609,.536,.128,c,0,-.168)
          for(let t of sides)B(x+t*.244,.292,-3.107,.031,.44,.376,bronze)
          if(lod)continue
          R(x,.88,-3.969,x,1.089,-3.969,.023,brass,6)
          R(x,1.039,-3.969,x,1.225,-3.969,.084,m.glow,8)
          for(let t of sides){
             R(x,.878,-3.98+.347*t,x,.893,-3.98+.347*t,.151,0xeee4d1,12)
             B(x+.216,.887,-3.98+.347*t,.065,.021,.198,0xd8c3a9)
             B(x-.183,.889,-3.98+.331*t,.013,.014,.192,steel)
             R(x-.224,.886,-3.963+.187*t,x-.224,1.058,-3.963+.187*t,.021,steel,7)
          }
       }
       for(let j=-1;j<=1;j++){
          const u=2.279*j-.148
          R(u,4.152,-1.782,u,2.673,-1.782,.011,brass,5)
          R(u,2.745,-1.782,u,2.616,-1.782,.101,bronze,8)
          R(u,2.624,-1.782,u,2.375,-1.782,.129,m.glow,9)
       }
       const x=s*3.548
       B(x,.626,-1.423,.782,1.118,.793,0x72452d)
       R(x,1.191,-1.423,x,1.564,-1.423,.182,m.rose,8)
       if(lod)return
       for(let j=0;j<22;j++){
          const a=j*2.3998,s=.428*sin(a),c=.467*cos(a),h=1.911+.361*sin(j*1.248)
          R(x,1.544,-1.423,x+s,h,-1.423+c,.016,0x5d6745,4)
          R(x+s,h,-1.423+c,x+1.164*s,h+.076,-1.423+c*1.166,.057,j%3?0xded6bd:0x919864,5)
       }
    })
 })
}


function build(k,b,lod=0){
 k.group(X,Y,Z,A,()=>{
   if(lod===2){
      k.box(0,3.393,-10.944,64.722,7.841,21.859,0x655747)
      k.box(0,5.863,-.511,64.784,2.641,1.221,cream)
      return
   }
   let m
   k.phases(
     function gracePalette(){m=palette(k)},
     function bookMatchedWalls(){limestone(k,m);gloss(k,m)},
     function graphicPanels(){graphics(k,m)},
     function slopingPortico(){street(k,m,lod)},
     function glassDrum(){opening(k,m,lod)},
     function polishedLining(){inside(k,m,lod)},
     function travertineDesk(){reception(k,m,lod)},
     function upholstery(){seating(k,m,lod);sculpture(k,m,lod)},
     function shopFrontage(){shopWindows(k,m,lod)},
     function juiceBar(){juice(k,m,lod);bank(k,m,lod)},
     function restaurantTables(){restaurant(k,m,lod)}
   )
 })
}
window.Landmarks||={}
window.Landmarks.graceHall={
 label:'Grace Building',lon:-73.98284415706563,lat:40.754470830710375,north:29,
 w:76,depth:118,h:11,absoluteY:true,walls:[wall],nearRange:111,midRange:265,
 phased:true,phaseMid:true,seats,desk:[-12.564,-8.612,H,Y],
 walk,block,build
}
})()

// College of Optometry, south façade and public entrance. Local axis is
// the centre of the main W42 canopy. See research/graceHall.md.
;(()=>{
'use strict'
const {sin,cos,abs,atan2,hypot,sqrt,PI,min,max,floor,ceil}=Math
const H=PI*.5,tau=2*PI,S=[-1,1]
const X=-538.43068277,Z=-3823.36404862,A=.06274657314,Y=21.917
const cream=0xdccab4,tan=0xc0a889,pink=0xbd3252,yellow=0xe3b928,blue=0x185698,
   stone=0xc5b5a0,silver=0x9b9b94,graphite=0x363538,dark=0x19202a,black=0x12191c,
   brass=0xbfa579,brassDark=0x755637,ivory=0xf1eadb,paper=0xe7e2d9,
   copper=0xb68666,claret=0x9c3530,navy=0x18376b,gray=0x858581
const wall=[[-11.825,-60.089],[11.47,-60.165],[11.65,-.015],[5.731,0],
   [5.731,-3.295],[8.325,-3.295],[8.325,-14.552],[7.22,-14.552],[7.22,-17.991],
   [-2.398,-17.991],[-2.398,-25.823],[-9.221,-25.823],[-9.221,-14.675],
   [-8.286,-14.675],[-8.286,-3.295],[-5.747,-3.295],[-5.747,.012],[-11.646,.012]]
const front=-3.322,rise=.158,run=.339,upper=.79,stair=-15.144
function walk(x,z){
 if(z>.038||z< -25.866||x< -9.233||x>8.356)return null
 if(z>=front&&abs(x)>5.742)return null
 if(z<front&&z> -14.665&&abs(x)>8.312)return null
 if(z< -17.944&&x> -2.393)return null
 if(x< -2.391&&z<stair)return Y+rise*min(5,ceil((stair-z)/run))
 return Y
}
function block(x,z){
 if(z< -25.894||z>.081||x< -10.39||x>10.174)return false
 if(abs(z-front)<.173&&abs(x)>1.072)return true
 if(z>front+.176)return false
 if(abs(abs(x)-1.127)<.126&&z>front-1.157)return true
 if(x>7.417||x< -7.478&&z> -14.725)return true
 if(z< -7.257&&z> -13.476&&x< -6.479)return true
 if(z< -10.291&&z> -12.349&&x>6.231)return true
 if(z< -14.657){
    if(x>1.915&&z< -15.261&&z> -16.309||x>6.163||z< -17.236&&x> -2.393)return true
    if(x>=-2.408&&x< -1.771)return true
    if(x< -2.39){
       if(z>stair-5*run-.222&&(x> -3.556||x< -7.088||abs(x+5.346)<.124))return true
       if(z< -23.81||x< -8.157||x> -2.813)return true
    }
 }
 if(z< -13.869&&z> -14.822&&(x< -7.033||x> -3.667&&x< -1.916))return true
 return false
}
const seats=[[-7.746,-14.186,0,Y+.452],[-2.966,-14.152,0,Y+.452],
   [-7.68,-24.169,0,Y+upper+.454],[-4.067,-24.169,0,Y+upper+.454]]
const cache=new WeakMap()
function palette(k){
 if(cache.has(k))return cache.get(k)
 const {T}=k
 const m={stone:k.finish('limestone'),ashlar:k.finish('ashlar'),dark:k.finish('charcoal'),
   steel:k.finish('steel'),brass:k.finish('brass'),glass:k.finish('shopglass'),
   smoke:k.finish('smoke'),pane:k.finish('glass'),metal:k.finish('zinc'),
   glow:new T.MeshBasicMaterial({color:0xfff7ed})}
 m.glow.name='SUNY · linear light'
 m.plaster=new T.MeshStandardMaterial({color:0xdcd9d1,emissive:0x8c8681,roughness:.743})
 m.plaster.name='SUNY · gallery plaster'
 m.bench=new T.MeshStandardMaterial({color:0x98302c,emissive:0x4d110b,roughness:.621})
 m.bench.name='SUNY · leather benches'
 cache.set(k,m)
 return m
}


function graphics(k,m){
 if(m.sheet)return
 const {T}=k
 const map=k.tex(1024,512,c=>{
    function fill(x,y,w,h,a){c.fillStyle=a;c.fillRect(x,y,w,h)}
    function label(text,x,y,font,a,w){
       c.fillStyle=a;c.font=font;c.textBaseline='middle';c.textAlign='center'
       c.fillText(text,x,y,w)
    }
    const white='#f3f6f9',blue='#153f83',darker='#1b2b53',sun='#edcc32',sand='#cdbda4'
    fill(0,0,1024,59,'#4d5966')
    label('The State University of New York',512,31,'42px Arial',white,952)
    fill(0,60,1024,51,'#c7c6bf')
    label('U N I V E R S I T Y   E Y E   C E N T E R',512,88,'bold 29px Arial','#252837',886)
    fill(0,112,1024,59,'#ad9f91')
    label('C O L L E G E  O F  O P T O M E T R Y',512,143,'bold 38px Arial','#5a4c42',989)
    fill(0,173,1024,339,white)
    const eye=(x,y,r,a)=>{
       c.beginPath()
       c.ellipse(x,y,r,.523*r,0,0,tau);c.fillStyle=a;c.fill()
       c.beginPath();c.arc(x,y,r*.364,0,tau);c.fillStyle=white;c.fill()
       c.beginPath();c.arc(x,y,r*.227,0,tau);c.fillStyle=blue;c.fill()
       c.beginPath();c.arc(x+r*.066,y-r*.097,r*.083,0,tau);c.fillStyle=white;c.fill()
    }
    // The long blue banners and diagram are original vector studies.
    c.save();c.beginPath();c.rect(0,175,46,337);c.clip()
    for(let j=-1;j<=3;j++){
       c.beginPath();c.strokeStyle=j%2?blue:'#3696cc';c.lineWidth=6.5
       c.ellipse(8,188+j*107,73,48,-.783,0,tau);c.stroke()
    }
    fill(0,317,47,56,white)
    c.beginPath();c.arc(23,345,18,0,tau);c.strokeStyle=blue;c.lineWidth=1.8;c.stroke()
    label('SUNY',23,345,'bold 11px Arial',blue,32);c.restore()
    const g=c.createLinearGradient(52,184,326,497)
    g.addColorStop(0,'#1d3381');g.addColorStop(.47,'#249ec2');g.addColorStop(1,'#211d44')
    fill(50,174,297,338,g)
    for(let j=0;j<26;j++){
       c.strokeStyle=j%3?'#ffffff68':'#ffffffbc';c.lineWidth=1
       c.beginPath();c.moveTo(50,294+j*3.14);c.bezierCurveTo(143,162+6*j,241,458-4*j,347,273+j*4.68);c.stroke()
    }
    label('University Eye Center',197,209,'bold 23px Arial',white,276)
    label('SUNY COLLEGE OF OPTOMETRY',197,239,'bold 12px Arial',sun,245)
    eye(197,338,71,darker)
    label('EYE CARE',197,451,'bold 23px Arial',white,255)
    label('W E S T   4 2 n d   S T R E E T',197,484,'bold 12px Arial',sun,224)
    fill(351,175,356,181,sand)
    label('State University of New York',530,224,'bold 19px Arial',darker,333)
    label('College of Optometry',530,247,'bold 21px Arial',darker,339)
    label('University Eye Center',530,273,'bold 21px Arial',darker,339)
    label('33 West 42nd Street',530,302,'16px Arial',darker,282)
    fill(710,176,151,159,'#2b5188')
    eye(785,236,55,white)
    label('SUNY',785,299,'28px Arial',white,124)
    fill(863,176,156,159,'#dbd5c7')
    for(let j=0;j<7;j++){
       label(['E','F P','T O Z','L P E D','P E C F D','E D F C Z P','F E L O P Z D'][j],941,197+j*19,'bold '+(23-2*j)+'px Arial',darker,134)
    }
    for(let i=0;i<3;i++){
       const x=354+i*222
       label(['Welcome','University Eye Center','Information'][i],x+108,381,'bold 19px Arial',blue,201)
       fill(x+17,399,178,2,blue)
       for(let j=0;j<6;j++)fill(x+16,416+j*13,74+((j*59+i*23+11)%66),3,'#617689')
    }
 })
 map.anisotropy=4
 const groups=[[2,4,1020,51],[3,62,1018,46],[3,114,1018,54],[1,177,44,331],[52,177,293,331],
    [354,178,350,174],[712,178,147,154],[865,178,152,152],[356,361,217,143],[578,361,217,143],[800,361,217,143]]
 m.signs=groups.map(([x,y,w,h])=>{
   const g=new T.PlaneGeometry(),uv=g.attributes.uv
   for(let j=0;j<4;j++)uv.setXY(j,(x+w*uv.getX(j))/1024,1-(y+h*(1-uv.getY(j)))/512)
   return g
 })
 m.sheet=new T.MeshStandardMaterial({map,emissiveMap:map,emissive:0x998f82,roughness:.594})
 m.sheet.name='SUNY · W42 wayfinding'
}
function tag(k,m,n,x,y,z,w,h,a=0){
 const M=new k.T.Matrix4().makeRotationY(a).scale(new k.T.Vector3(w,h,1)).setPosition(x,y,z)
 k.add(m.signs[n],m.sheet,M)
}
function tiles(k,m){
 if(m.floor)return
 const {T}=k,r=k.rng(2891)
 const t=k.tex(256,128,(c,w,h)=>{
   for(let j=0;j<2;j++)for(let i=0;i<4;i++){
      const x=64*i,y=64*j,v=190+floor(9*r())
      c.fillStyle='rgb('+v+','+(v-8)+','+(v-17)+')';c.fillRect(x,y,64,64)
      c.fillStyle='#756759c2';c.fillRect(x,y,64,.72);c.fillRect(x,y,.69,64)
      c.fillStyle='#f0eacf62';c.fillRect(x,y+1,64,.7)
      for(let n=0;n<125;n++){
        c.fillStyle=r()<.62?'#5b4e441f':'#ffffff32'
        c.fillRect(x+r()*64,y+r()*64,.57+r()*.97,.47+r()*.77)
      }
   }
 })
 t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(.397,.794);t.anisotropy=4
 m.floor=new T.MeshStandardMaterial({map:t,emissiveMap:t,emissive:0xb3a598,roughness:.308})
 m.floor.name='SUNY · stone tile'
 const wash=k.tex(64,64,(c,w,h)=>{
   const g=c.createLinearGradient(0,h,0,0)
   g.addColorStop(0,'#fbf4eb');g.addColorStop(.123,'#efebe5');g.addColorStop(.63,'#c9c4bc');g.addColorStop(1,'#a1998f')
   c.fillStyle=g;c.fillRect(0,0,w,h)
 })
 m.soffit=new T.MeshBasicMaterial({map:wash})
 m.soffit.name='SUNY · folded soffits'
 const ao=k.tex(64,64,(c,w,h)=>{
   const pixels=c.createImageData(w,h)
   for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const u=Math.abs((x+.5)/w-.5)*2,v=Math.abs((y+.5)/h-.5)*2
      const f=min(1,max(0,(1-u)*3))*min(1,max(0,(1-v)*2.36))
      pixels.data[4*(x+y*w)+3]=floor(f*141)
   }
   c.putImageData(pixels,0,0)
 })
 m.ao=new T.MeshBasicMaterial({map:ao,depthWrite:false,transparent:true})
 m.ao.name='SUNY · contact shadow'
 m.ao.userData.noShadow=true
}


function facade(k,m,lod){
 const {box:B,group:G,rod:R,plane:P}=k
 const base=.016
 // Three white limestone bays over the recessed entry. A projecting
 // cornice separates them from five narrower original window bays.
 B(0,12.923,-29.642,23.066,17.546,58.174,0x948573)
 B(0,2.085,-40.991,22.948,4.368,29.449,stone)
 B(0,5.418,-.219,23.31,2.266,.594,m.stone)
 B(0,6.424,.121,23.289,.147,.391,m.ashlar)
 B(0,6.624,-.052,23.24,.247,.301,cream)
 B(0,9.056,-.395,23.232,5.243,.143,m.smoke)
 B(0,14.32,-.408,23.209,5.47,.132,m.smoke)
 for(let [y,h] of [[8.432,3.386],[14.071,2.919]]){
    for(let s of S){
       B(s*10.726,y,-.185,1.767,h+.012,.476,m.stone)
       B(s*6.371,y,-.138,1.401,h+.004,.406,m.stone)
       B(s*8.44,y,-.193,.116,h,.314,graphite)
       B(s*8.417,y-h*.5+.058,-.123,2.698,.116,.288,brassDark)
       for(let j=0;j<2;j++){
          const x=s*(7.718+1.399*j)
          P(x,y,-.255,1.244,h-.12,m.pane)
          B(x,y+h*.5-.381,-.178,1.297,.061,.102,dark)
          if(j&&y<9&&!lod)for(let t=0;t<6;t++)B(x,y+1.624-t*.066,-.134,1.297,.021,.067,graphite,0,.219)
       }
    }
    for(let j=-4;j<=4;j++){
      const x=j*1.245
      B(x-.621,y,-.188,.079,h,.309,0x514438)
      P(x,y,-.271,1.172,h-.119,m.pane)
      if(y<9)B(x,y+.964,-.167,1.168,.063,.088,dark)
    }
    B(5.602,y,-.187,.084,h,.311,0x4c4237)
    B(0,y-h*.5+.037,-.129,11.296,.071,.289,brassDark)
 }
 B(0,11.314,-.172,23.237,2.443,.484,m.stone)
 B(0,11.267,.036,10.863,.883,.12,stone)
 tag(k,m,2,0,11.246,.105,10.689,.763)
 B(0,16.337,-.133,23.225,1.622,.478,m.stone)
 B(0,17.161,.047,23.24,.136,.483,stone)
 B(0,17.499,.003,23.278,.569,.464,m.ashlar)
 B(0,17.823,.214,23.487,.147,.858,cream)
 B(0,17.971,.261,23.511,.152,.981,stone)
 B(0,18.09,.267,23.582,.096,1.014,gray)
 B(0,19.887,-.42,23.202,3.792,.153,m.smoke)
 for(let j=-2;j<=2;j++){
    const x=j*4.247,mid=abs(j)<2,w=mid?1.925:2.511
    B(x,20.101,-.214,w,3.037,.151,m.pane)
    B(x,18.377,-.099,4.244,.481,.498,m.stone)
    B(x,21.665,-.173,4.248,.244,.523,m.stone)
    for(let s of S){
       B(x+s*(w*.5+.128),20.081,-.147,.266,3.128,.509,m.ashlar)
       if(!lod)B(x+s*(w*.5+.077),20.114,.115,.087,3.009,.096,cream)
    }
    B(x,18.67,.094,w+.517,.106,.566,cream)
    B(x,18.857,-.078,w,.086,.198,graphite)
    B(x,20.427,-.086,w,.076,.144,dark)
    if(mid){
       B(x,21.613,.116,2.561,.187,.516,m.ashlar)
       B(x,21.728,.263,2.811,.071,.558,cream)
    }else B(x,20.163,-.067,.098,2.98,.184,graphite)
 }
 for(let s of S)B(s*10.819,19.867,-.087,1.554,3.733,.507,m.stone)
 for(let j=-2;j<=1;j++){
    const x=(j+.5)*4.247
    B(x,19.97,-.119,1.795,3.682,.448,m.stone)
    B(x,19.683,.122,.687,2.217,.281,m.ashlar)
    B(x,18.797,.259,1.203,.283,.463,stone)
    B(x,19.092,.27,.934,.264,.318,cream)
    if(lod)continue
    for(let t of S){
       R(x+.463*t,19.199,.364,x+.216*t,20.258,.33,.115,stone,6)
       R(x+.221*t,20.35,.309,x+.406*t,20.548,.313,.105,tan,6)
       B(x+.341*t,19.46,.389,.111,.715,.066,cream,0,0,.189*t)
       R(x+.445*t,19.203,.409,x+.445*t,19.203,.478,.151,cream,8)
    }
    R(x,20.61,.297,x,20.811,.298,.188,m.stone,8)
    R(x,19.765,.268,x,19.765,.436,.224,cream,10)
    R(x,19.765,.416,x,19.765,.468,.138,silver,8)
 }
 if(!lod){
    for(let j=-42;j<=42;j++)B(j*.272,17.454,.266,.122,.279,.24,tan)
    for(let i=-2;i<=2;i++){
       const x=i*4.237
       B(x,17.491,.419,.344,.406,.341,cream)
       R(x,17.487,.525,x,17.487,.71,.179,m.stone,10)
    }
 }
 for(let s of S)G(6.348*s,0,0,0,()=>{
    for(let y of [7.104,16.974]){
       B(0,y,.327,1.372,.071,.099,m.steel)
       for(let t of S)B(.54*t,y,.127,.051,.082,.378,graphite)
    }
    B(0,12.037,.297,1.208,9.811,.052,ivory)
    tag(k,m,3,0,12.036,.362,1.211,9.815)
 })
}
function canopy(k,m,lod){
 const {box:B,group:G,rod:R,plane:P}=k
 for(let s of S){
    B(s*8.671,1.964,-1.672,5.921,4.784,3.527,m.stone)
    B(s*8.642,.228,.128,5.953,.464,.17,0x716d66)
    B(s*8.663,3.641,.191,5.927,1.246,.249,m.ashlar)
    B(s*5.622,1.618,-1.888,.203,3.446,3.743,m.brass)
    if(!lod)for(let j=0;j<6;j++)B(s*5.516,1.619,-.248-j*.571,.018,3.284,.026,0x442c21)
    B(s*4.701,1.752,-3.511,1.621,3.519,.291,graphite)
    R(s*6.898,7.017,.089,s*6.591,4.083,5.916,.036,m.steel,8)
    R(s*6.841,6.88,.35,s*6.825,6.739,.645,.074,m.steel,8)
    R(s*10.784,5.61,.171,s*10.864,7.714,3.652,.044,m.steel,7)
    B(s*10.877,6.716,2.417,.041,1.711,1.752,paper,0,-.534)
    tag(k,m,6,s*10.903,6.718,2.416,1.514,1.537,H)
    tag(k,m,6,s*10.851,6.718,2.416,1.514,1.537,-H)
 }
 tag(k,m,5,-8.694,2.928,.335,4.162,1.664)
 R(-8.692,1.727,.169,-8.692,1.727,.259,.536,0x634a31,24)
 R(-8.692,1.727,.252,-8.692,1.727,.274,.482,brass,24)
 R(-8.692,1.727,.27,-8.692,1.727,.298,.369,m.brass,24)
 if(!lod)for(let j=0;j<25;j++){
    const a=tau*j/25,x=-8.692+.429*sin(a),y=1.727+.429*cos(a)
    B(x,y,.296,.034,.059,.047,0x47361e,0,0,-a)
 }
 B(8.791,2.124,.322,4.233,3.855,.173,graphite)
 tag(k,m,4,8.791,2.146,.422,4.141,3.734)
 B(0,3.528,2.612,12.071,.282,8.197,m.plaster)
 B(0,4.002,3.32,13.794,.694,6.623,0x4c5155)
 B(0,4.011,6.639,13.944,.577,.094,m.metal)
 tag(k,m,0,0,4.024,6.697,12.453,.575)
 B(0,3.526,6.719,12.216,.417,.106,0xb6b6af)
 tag(k,m,1,0,3.517,6.791,10.457,.406)
 B(0,4.407,3.346,13.922,.119,6.758,0x424446)
 for(let s of S){
    B(s*6.098,3.542,3.368,.188,.396,6.753,stone)
    tag(k,m,1,s*6.203,3.528,3.367,6.343,.364,s*H)
    B(s*5.903,3.407,2.635,.125,.089,7.983,0x4e5052)
 }
 if(lod)return
 for(let i=-2;i<=2;i++)for(let j=0;j<5;j++){
    R(i*2.284,3.367,-.826+1.589*j,i*2.284,3.405,-.826+1.589*j,.091,gray,8)
    R(i*2.284,3.356,-.826+1.589*j,i*2.284,3.374,-.826+1.589*j,.066,m.glow,8)
 }
 for(let j=0;j<3;j++){
    const z=1.864*j+.377
    B(0,3.327,z,11.928,.145,.204,0xa8aba9)
    B(0,3.246,z,11.872,.023,.17,0x733334)
 }
}


function doors(k,m,lod){
 const {box:B,plane:P,group:G,rod:R}=k
 G(0,0,front,0,()=>{
    B(0,3.116,-.124,8.356,.211,.234,graphite)
    B(0,3.213,-.064,8.327,.079,.34,silver)
    B(0,2.433,-.052,8.211,.135,.196,graphite)
    P(0,2.77,-.119,8.151,.563,m.glass)
    P(0,2.77,-.151,8.151,.563,m.glass,PI)
    for(let s of S){
       B(2.601*s,.12,-.018,2.942,.226,.155,0x37312c)
       B(2.604*s,1.257,.016,2.938,.052,.105,silver)
       for(let i=0;i<=3;i++){
          const x=(1.104+i*.986)*s
          B(x,1.553,-.033,.064,3.108,.139,graphite)
          if(i<3){
             P(x+.484*s,1.297,-.075,.926,2.157,m.glass)
             P(x+.484*s,1.297,-.121,.926,2.157,m.glass,PI)
             if(i===1)tag(k,m,6,x+.477*s,1.611,.036,.308,.316)
          }
       }
       B(1.102*s,1.163,-.553,.031,2.337,1.114,m.glass)
       B(1.102*s,1.204,-1.146,.058,2.418,.058,graphite)
       B(1.101*s,.088,-.562,.057,.175,1.125,graphite)
       B(1.1*s,2.314,-.567,.061,.074,1.125,graphite)
       B(1.074*s,1.091,-.569,.075,.068,.892,brass)
       R(.995*s,.875,-1.017,.995*s,1.428,-1.017,.017,m.steel,8)
       for(let h of [.908,1.394])R(.995*s,h,-1.017,1.093*s,h,-1.017,.013,m.steel,6)
       if(!lod)B(3.693*s,1.784,.031,.381,.408,.021,ivory)
    }
 })
 B(0,.007,-4.618,6.693,.012,2.128,0x3f4346)
 if(!lod)for(let j=-4;j<=4;j++)B(.701*j,.014,-4.618,.009,.005,2.081,0x746d64)
}
function lobby(k,m,lod){
 const {box:B,plane:P,rod:R,group:G}=k
 // Continuous apron under the canopy, recessed door and public lobby.
 B(0,-.125,-1.666,11.653,.25,3.308,m.floor)
 B(0,-.164,-9.231,16.537,.328,11.826,m.floor)
 B(2.796,-.131,-16.563,9.817,.262,2.838,m.floor)
 B(-5.754,upper-.239,-21.266,6.911,.478,8.854,m.floor)
 B(-5.747,.21,-25.113,6.849,1.286,.997,cream)
 // Solid wall returns behind the two desks close the gallery ends.
 B(-8.581,2.057,-14.611,1.397,4.126,.193,m.plaster)
 B(7.686,2.047,-14.632,1.106,4.099,.206,m.plaster)
 B(7.149,2.049,-16.289,.207,4.128,3.389,m.plaster)
 B(-8.116,1.956,-8.96,.224,4.248,11.454,m.plaster)
 B(8.096,1.959,-8.913,.238,4.243,11.122,m.plaster)
 for(let s of S){
    B(6.138*s,2.028,-3.444,3.891,4.307,.181,m.plaster)
    B(6.239*s,3.664,-6.691,3.326,.901,6.581,m.plaster)
    B(6.72*s,2.008,-7.191,.392,4.286,1.368,m.plaster)
 }
 B(-2.052,2.024,-16.318,.773,4.214,3.359,m.plaster)
 B(1.964,2.036,-16.331,.534,4.241,3.389,m.plaster)
 B(6.996,2.043,-14.833,.716,4.22,.771,m.plaster)
 B(2.417,1.967,-17.83,9.747,4.372,.406,m.plaster)
 B(-.038,3.724,-14.751,13.56,.797,.301,m.plaster)
 B(-.019,1.64,-17.559,2.685,3.284,.221,m.plaster)
 B(-.024,1.293,-17.426,1.997,2.534,.167,silver)
 for(let s of S)B(.471*s,1.266,-17.323,.917,2.482,.068,0x736f68)
 B(0,2.746,-17.318,.546,.185,.133,dark)
 B(0,2.743,-17.227,.21,.073,.028,m.glow)
 for(let s of S){
    R(s*1.656,.928,-14.763,s*1.656,.928,-17.481,.031,m.steel,8)
    R(s*1.656,.003,-14.763,s*1.656,.934,-14.763,.025,silver,7)
 }
 for(let j=0;j<6;j++){
    const z=-4.407-j*1.936
    // Splayed blades over the reception area. Match the perspective
    // of the broad luminous ceiling without baking a light texture.
    G(0,0,z,-.124,()=>{
       B(0,3.909,0,16.47,.128,1.984,m.plaster)
       B(0,3.753,.873,16.421,.247,.13,paper)
       P(0,3.832,-.079,16.343,1.758,m.soffit,0,H)
       B(0,3.797,.656,16.423,.037,.156,m.glow)
    })
 }
 B(.73,3.941,-16.333,12.669,.126,3.63,m.plaster)
 B(-5.741,3.964,-20.586,6.858,.096,10.232,m.plaster)
 if(lod)return
 for(let j=0;j<4;j++){
    const x=-4.743+j*2.667
    R(x,3.819,-16.4,x,3.889,-16.4,.119,ivory,8)
    R(x,3.807,-16.4,x,3.837,-16.4,.092,m.glow,8)
 }
}
function reception(k,m,lod){
 const {box:B,rod:R,plane:P,group:G}=k
 // Coloured planes wrap the white pier, stair opening and counters.
 const wedge=(a,b,c,d,e,f,z,color)=>{
    const t=new k.T.BufferGeometry()
    const v=(c-a)*(f-b)-(d-b)*(e-a)>0?[a,b,z,c,d,z,e,f,z]:[a,b,z,e,f,z,c,d,z]
    t.setAttribute('position',new k.T.Float32BufferAttribute(v,3))
    t.computeVertexNormals();k.add(t,color)
 }
 B(-3.067,2.113,-14.735,1.488,4.251,.267,m.plaster)
 B(-7.819,1.972,-14.792,1.246,4.256,.295,m.plaster)
 wedge(-3.799,3.625,-3.799,1.44,-1.708,2.25,-14.566,0xf2b733)
 wedge(-3.799,.64,-3.799,1.47,-1.704,2.24,-14.573,0xe3cc51)
 wedge(1.708,.824,1.708,2.83,2.236,1.612,-14.557,0xf0b73b)
 tag(k,m,8,-2.863,1.955,-14.531,1.121,.668)
 wedge(2.241,3.289,2.241,2.012,6.761,1.332,-17.514,0x144e93)
 wedge(2.241,1.123,6.756,3.43,6.756,2.053,-17.489,0x2063a6)
 wedge(4.34,2.376,6.762,3.435,6.759,2.191,-17.458,navy)
 tag(k,m,9,3.809,2.362,-17.424,1.698,1.029)
 for(let [x,z,w,a] of [[4.354,-15.786,4.088,0],[-6.914,-10.38,5.647,H]])G(x,0,z,a,()=>{
    P(0,.008,.029,w+.678,1.793,m.ao,0,-H)
    B(0,.576,0,w,1.051,.846,m.steel)
    B(0,1.123,.029,w+.132,.078,.93,m.plaster)
    B(0,.084,.425,w,.097,.067,dark)
    for(let j=0;j<5;j++){
       B((j-2)*w*.2,.579,.429,w*.193,.932,.039,0x90949c)
       B((j-2)*w*.2-.091*w,.58,.46,.019,.958,.044,silver)
    }
    for(let s of S){
       const u=w*.288*s
       B(u,1.247,-.166,.069,.236,.084,graphite)
       B(u,1.455,-.204,.487,.317,.072,dark,0,-.093)
       B(u-.36,1.19,.056,.166,.053,.238,0x718697)
    }
 })
 G(-7.942,0,-9.987,H,()=>{
    wedge(-2.964,3.991,-2.925,.688,1.689,.294,.013,pink)
    wedge(-1.891,3.154,1.417,3.982,1.623,.676,.039,0x98284a)
    wedge(1.189,3.991,1.647,.484,3.446,2.286,.044,0xc1556c)
    tag(k,m,10,-.317,2.099,.064,1.478,1.013)
 })
 if(lod)return
 for(let j=0;j<3;j++){
    const z=-10.468-j*.703
    P(7.015,.009,z,1.87,.654,m.ao,0,-H)
    B(7.002,.596,z,1.368,1.081,.27,m.steel)
    B(7.002,1.151,z,1.379,.056,.277,graphite)
    B(6.792,1.189,z,.214,.024,.182,0x467269)
    B(6.832,.511,z-.343,.05,.116,.48,silver)
 }
}


function gallery(k,m,lod){
 const {box:B,group:G,rod:R,plane:P}=k
 // Five steps separate the small public art gallery from the desk.
 // Each half remains accessible between the three handrails.
 for(let j=0;j<5;j++){
   const y=(j+1)*rise,z=stair-(j+.5)*run
   B(-5.324,y-.154,z,3.763,.308,run,m.floor)
   B(-5.327,y-.012,z+.156,3.751,.017,.029,0x958370)
   B(-5.329,y+.004,z+.13,3.737,.007,.033,gray)
 }
 for(let x of [-7.119,-5.346,-3.572]){
    R(x,.949,stair+.322,x,.949,stair,.031,m.steel,8)
    R(x,.949,stair,x,upper+.949,stair-5*run,.031,m.steel,8)
    R(x,upper+.949,stair-5*run,x,upper+.949,stair-5*run-.316,.031,m.steel,8)
    R(x,.031,stair+.247,x,.949,stair+.247,.023,m.steel,8)
    R(x,upper,stair-5*run-.282,x,upper+.945,stair-5*run-.282,.023,m.steel,8)
 }
 B(-9.097,2.225,-20.311,.277,3.469,11.122,m.plaster)
 B(-2.532,2.253,-21.828,.204,3.433,8.123,m.plaster)
 B(-5.716,2.291,-25.613,6.679,3.583,.322,m.plaster)
 B(-7.984,.439,-15.972,1.616,.877,1.768,m.plaster)
 B(-3.025,.444,-16.546,.928,.881,1.942,m.plaster)
 B(-7.993,.891,-15.974,1.656,.089,1.801,paper)
 for(let j=0;j<8;j++){
    const z=-18.037-j*.908
    const color=[0xe8d524,0xe5a317,0xc03d44,0x242d37,0x8a3449,0xd97955,0x498671,0x285480][j]
    B(-8.867,2.356,z,.179,2.875,.891,color)
    B(-8.712,3.599,z,.27,.081,.081,dark,0,0,.285)
    R(-8.554,3.636,z,-8.693,3.519,z,.062,m.plaster,7)
    B(-8.24,3.736,z,.043,.203,.017,silver)
 }
 for(let j=-1;j<=1;j++){
   const x=-5.841+j*1.774
   B(x,2.571,-25.374,1.381,1.977,.131,gray)
   tag(k,m,[6,7,4][j+1],x,2.584,-25.297,1.269,1.782)
   B(x,3.766,-24.887,1.251,.074,.142,m.glow)
 }
 B(-8.185,3.809,-21.456,.076,.082,7.594,silver)
 B(-5.844,3.84,-21.655,.227,.072,7.284,m.glow)
 for(let [x,z] of [[-7.746,-14.186],[-2.966,-14.152],[-7.68,-24.169],[-4.067,-24.169]])G(x,z< -19?upper:0,z,0,()=>{
    const w=x< -7.5?1.238:1.343
    P(0,.008,0,w+.582,1.142,m.ao,0,-H)
    B(0,.281,0,w,.28,.627,m.bench)
    B(0,.436,0,w+.033,.053,.663,claret)
    for(let s of S){
       B(s*w*.401,.068,0,.042,.122,.531,silver)
       B(s*w*.396,.436,0,.01,.064,.626,0x8b3934)
    }
 })
 if(lod)return
 for(let j=0;j<4;j++){
    G(-2.707,0,-18.906-j*1.35,-H,()=>{
       B(0,2.418,0,.968,1.235,.157,0x302830)
       tag(k,m,[6,7,4,6][j],0,2.418,.089,.881,1.138)
       B(.224,1.653,.087,.321,.123,.039,ivory)
    })
 }
}
function build(k,b,lod=0){
 k.group(X,Y,Z,A,()=>{
   if(lod===2){
     k.box(-.083,10.411,-30.117,23.113,22.748,60.183,stone)
     k.box(0,4.013,3.313,13.893,.734,6.633,graphite)
     return
   }
   let m
   k.phases(
     function sunyPalette(){m=palette(k)},
     function sunySigns(){graphics(k,m)},
     function sunyLighting(){tiles(k,m)},
     function historicFace(){facade(k,m,lod)},
     function sunyEntrance(){canopy(k,m,lod);doors(k,m,lod)},
     function sunyLobby(){lobby(k,m,lod)},
     function sunyWelcome(){reception(k,m,lod)},
     function sunyGallery(){gallery(k,m,lod)}
   )
 })
}
window.Landmarks||={}
window.Landmarks.sunyOptometry={
 label:'SUNY College of Optometry',lon:-73.98234127305224,lat:40.754259253093224,north:29,
 w:26,depth:121,h:22.1,absoluteY:true,walls:[wall],nearRange:92,midRange:248,
 phased:true,phaseMid:true,seats,desk:[4.514,-16.636,0,Y],walk,block,build
}
})()
