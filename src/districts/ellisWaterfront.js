// Ellis Island's East Lawn, ferry quay and American Immigrant Wall of Honor.
// See research/ellisWaterfront.md for the plans and photographic evidence.
// Local coordinates continue districts/liberty.js. The basin lies toward +Z.
;(()=>{
'use strict'
const {PI:pi,sin,cos,abs,atan2,hypot,ceil,floor,max,min}=Math
const tau=2*pi,both=[-1,1]
const X=47.2,Z=-79.425,R=39.08,inner=34.78,outer=42.658,lane=36.731
const strip=-7.92,straight=[[-117.737,-85.05],[-81.722,-49.736]]
const ring=(t,r=R)=>[X+r*sin(t),Z+r*cos(t)]
// The wider cut opens to the skyline overlook. The south gate also serves
// the accessible approach coming from the museum's eastern forecourt.
const gates=[[-2.589,.043],[-.877,.043],[-.027,.093],[1.021,.044],[2.355,.329]]
const sections=gates.map(([t,r],i)=>{
   const [u,s]=gates[(i+1)%gates.length]
   return [t+r,u-s+(i===gates.length-1?tau:0)]
})
const inGate=(a,pad=0)=>gates.some(([t,r])=>abs(a-t)<r-pad)
const flagX=122.88,flagZ=-16.27,terrace=[70.117,-26.383,88.821,25.907]
const ruins=[[49.21,-57.72],[53.19,-60.24],[62.14,-51.812],[54.04,-47.27],[49.21,-48.36]]
const frontBeds=[[11.371,32.947,20.21,58.661],[-16.635,32.945,-7.785,58.657]]
const booths=[[-22.87,57.742,3.89,3.154],[28.74,57.797,3.417,3.128]]
const posters=[[42.655,-36.86,0,0],[63.551,-53.637,2.06,1],[10.921,-103.678,-1.871,2],[83.817,-112.94,-.785,3],[6.747,37.674,-1.571,4],[-7.793,-43.281,0,5]]
const tables=[],plants=[],benches=[]
const inside=(x,z,p,r=0)=>x>p[0]-r&&x<p[2]+r&&z>p[1]-r&&z<p[3]+r
const plant=(x,z,h,r,y=.051,d=.225)=>plants.push([x,y,z,h,r,d,[1,2,3,6,5][plants.length%5],plants.length*1.783])
for(let j=0;j<25;j++){
   const t=(j+.341)*tau/25+.048*sin(j*4.13),q=cos(j*3.83)
   // Preserve the line across the planted lawn, the eastern outlook,
   // and the low fort excavation by the south entrance.
   const [x,z]=ring(t,29.341+1.149*q)
   if(abs(x-46)>3.51&&!(x>47&&x<64&&z> -63)&&abs(t-2.355)>.401)plant(x,z,12.431+2.021*q,5.622+.67*q)
   if(j%5===1&&abs(x-46)>8&&(x<41||z< -71)&&abs(t-2.355)>.66){
      const [a,b]=ring(t+.283,19.04+.923*q)
      if(abs(a-46)>3.1)plant(a,b,10.92,4.91)
   }
}
for(let j=0;j<9;j++){
   plant(-1.61,-51.169-j*8.391,10.86+.85*cos(j),4.283,.01)
   if(j<8)plant(-14.893,-54.697-j*8.714,12.73+1.16*sin(j),5.018,.011,.265)
   if(j!==3&&j!==4)plant(6.142,-50.316-j*8.403,11.34+.41*sin(j*2.1),4.124,.01)
}
for(let j=0;j<7;j++)plant(j<2?86.991:91.287,-37.68-j*6.298,9.85+sin(j*1.74),3.794,.034)
for(let [x,z,h,r] of [[73.58,-34.292,10.915,4.05],[81.243,-34.013,11.31,4.31],[98.931,-33.318,9.743,4.527],[101.524,-41.238,11.91,4.67]])plant(x,z,h,r)
for(let z of [-20.837,-13.372,-5.91,1.548,9.006,16.464,23.922]){
   for(let x of [74.61,84.341])plant(x,z,12.531+1.412*cos(z*.391),4.97+.564*sin(z),.094)
}
for(let j=0;j<10;j++)for(let i=0;i<4;i++){
   const z=-23.392+5.11*j,x=72.462+i*4.201
   if(!plants.some(([a,,b])=>hypot(a-x,b-z)<2.142))tables.push([x,z,.791*((i+j)%2)])
}
for(let [x,z,a] of [[70.961,37.065,pi/2],[70.961,45.26,pi/2],[70.961,53.392,pi/2],[58.713,-34.221,pi],[52.787,-34.221,pi],[35.214,-32.88,pi],[-3.624,-58.71,-pi/2],[-3.624,-67.81,-pi/2],[-3.624,-96.85,-pi/2],[-3.624,-109.162,-pi/2]])benches.push([x,z,a])
function walk(x,z){
   if(z>=-42&&z<=67&&x>=63+(z+42)/109&&x<=70+(z+42)/109)return .119
   if(z< -33.94&&x>3.91&&x<91.41){
      const d=hypot(x-X,z-Z)
      if(d<=outer&&d>=inner)return .086
      if(inside(x,z,[44.147,-45.444,47.923,-30.51]))return .069
      if(d<inner)return .046
      if(x-z>183&&x<90.826&&z> -121.672)return .062
   }
   if(z< -39.381&&z> -119.537&&abs(x-strip)<4.111)return .086
   if(x>22.79&&x<91&&z> -33.86&&z< -27.719)return .072
   if(inside(x,z,terrace))return .099
   if(x>88.27&&x<93.29&&z> -47.61&&z<25.827)return .078
   if(x>92&&hypot(x-flagX,z-flagZ)<7.27)return .093
   if(x>89&&z> -43.7&&z<30&&z+x*.977>109.061)return .074
   if(x>63.7&&x<90.117&&z>=-44.243&&z<=28)return .055
}
function block(x,z){
   if(z< -35&&x<94&&x>2){
      const d=hypot(x-X,z-Z)
      if(abs(d-R)<.483&&!inGate(atan2(x-X,z-Z),.0061))return true
      if(abs(d-34.124)<.153&&!inGate(atan2(x-X,z-Z),.0037))return true
      if(x>48.9&&x<62.46&&z> -61&&z< -46&&CityGeo.contains(ruins,x,z))return true
   }
   if(z< -39&&abs(x-strip)<.504&&straight.some(([a,b])=>z>=a-.187&&z<=b+.187))return true
   if(z<26&&x> -16&&x<105){
      for(const [a,,b,,,d] of plants)if(abs(x-a)<.487&&hypot(x-a,z-b)<d+.104)return true
   }
   if(x>60&&z<26){
      if(hypot(x-flagX,z-flagZ)<2.897)return true
      if(x<64.239&&x>61.023&&abs(z+10.03)<3.138)return true
      if(inside(x,z,[70.442,-36.812,84.821,-31.883],.121))return true
      if(inside(x,z,terrace)&&tables.some(([a,b])=>abs(x-a)<1.348&&hypot(x-a,z-b)<1.246))return true
   }
   if(benches.some(([a,b,t])=>abs(x-a)<(t===pi?1.07:.339)&&abs(z-b)<(t===pi?.339:1.07)))return true
   if(posters.some(([a,b,t])=>{
      const u=x-a,v=z-b
      return abs(u*cos(t)-v*sin(t))<.818&&abs(u*sin(t)+v*cos(t))<.347
   }))return true
   if(z>26.082&&z<52.917&&abs(abs(x-1.76)-5.95)<.431&&abs((z-26.71)/3.2-Math.round((z-26.71)/3.2))<.144)return true
   if(z>55.34&&z<60.411&&booths.some(([a,b,w,h])=>abs(x-a)<w/2+.101&&abs(z-b)<h/2+.101))return true
   return false
}

const gun=0x343938,iron=0x232b2a,bronze=0x83613e,pole=0xb3b6b0,brushed=0xbcbab1,ash=0x867d6d
const slate=0x484e4e,cream=0xd7ccb6,putty=0xb0a692,oak=0x927154,pine=0x233730,red=0x922f26,navy=0x1f3d5a
const cards=[
 ['The American Immigrant','Wall of Honor','The stainless steel panels trace','a circle on the East Lawn.','Follow the arc toward the harbor.'],
 ['Fort Gibson','Harbor defense','The fort protected the approach','to New York in the early 1800s.','Part of its wall survives here.'],
 ['The Wall of Honor','East Lawn','This walk links the curved wall','with the later straight section','near the museum.'],
 ['Across the harbor','Lower Manhattan','The Hudson meets the East River','beyond the tip of Manhattan.','Look east across Upper New York Bay.'],
 ['Ellis Island','Arrivals','The Baggage Room is ahead.','Take the stairs or elevator up','to the Registry Room.'],
 ['Wall of Honor','The second phase','This later row of panels extends','the circle on the East Lawn.','A gap links the two sides.']
]
function guide(k){
 const {T}=k
 const map=k.tex(768,768,(g,w,h)=>{
    g.fillStyle='#1e2d2d';g.fillRect(0,0,w,h)
    for(let j=0;j<6;j++){
       const [a,b,...lines]=cards[j]
       g.save();g.translate(384*(j%2),256*floor(j*.5))
       g.fillStyle='#d7d1bc';g.fillRect(7,6,370,244)
       g.fillStyle='#243238';g.fillRect(7,6,370,69)
       g.fillStyle='#f1e9d4';g.font='bold 19px Georgia';g.fillText(a,18,34,336);g.fillText(b,18,59,334)
       g.fillStyle='#463c32';g.font='13px Arial'
       for(let i=0;i<lines.length;i++)g.fillText(lines[i],18,114+22*i,218)
       g.fillStyle='#213330';g.fillRect(8,212,367,36)
       g.fillStyle='#d9b881';g.font='bold 13px Arial';g.fillText('ELLIS  ISLAND    /    EAST  LAWN',19,235)
       g.fillStyle='#b3baa5';g.fillRect(244,87,120,109)
       g.fillStyle='#909b77';g.beginPath();g.arc(304,141,43,0,tau);g.fill()
       g.lineWidth=4;g.strokeStyle='#42514c'
       for(let [start,end] of sections){
          g.beginPath();g.arc(304,141,43,start-pi/2,end-pi/2);g.stroke()
       }
       g.fillStyle='#724533';g.fillRect(251,99,4,83)
       g.fillStyle='#795e43';g.beginPath();g.moveTo(309,164);g.lineTo(319,172);g.lineTo(310,175);g.fill()
       const [u,v]=posters[j],x=max(250,min(356,304+(u-X)*1.11)),y=max(98,min(190,141+(v-Z)*1.11))
       g.fillStyle='#b24731';g.beginPath();g.arc(x,y,4.5,0,tau);g.fill()
       g.restore()
    }
 })
 return new T.MeshStandardMaterial({map,roughness:.49})
}
// Microscopic interrupted strokes suggest the rhythm of the etching.
// No names or person records are generated. The panel color varies with
// the viewer, sky, floor and a deliberately blurred canopy band.
function engraving(k){
 const {T}=k,random=k.rng(1998)
 const map=k.tex(512,640,(g,w,h)=>{
    g.fillStyle='#eeeae2';g.fillRect(0,0,w,h)
    for(let y=0;y<h;y++){
       g.fillStyle='rgba(99,101,101,'+random()*.118+')';g.fillRect(0,y,w,1)
    }
    g.fillStyle='#756e63';g.fillRect(15,21,w-30,1)
    g.fillStyle='#827f72';g.fillRect(15,h-16,w-30,1)
    for(let j=0;j<7;j++){
       let x=14+j*69.55
       for(let i=0;i<143;i++){
          const y=28+i*4.144
          g.fillStyle=random()<.3?'#625e5c':'#746e68'
          const l=12+random()*22,h=9+random()*(52-l)
          g.fillRect(x,y,l,1.79);g.fillRect(x+l+2.6,y,h,1.65)
       }
    }
    g.globalAlpha=.49
    for(let i=0;i<128;i++){
       g.fillStyle=i%3?'#e7e1d9':'#b8b7b4'
       g.fillRect(11+random()*(w-22),25,.81,h-40)
    }
 })
 const m=new T.MeshStandardMaterial({map,roughness:.47,metalness:.231})
 // Soft nearby figures reflected in each panel's own plane. Only the
 // four closest visible visitors on the wall walks are considered. They
 // are read from the existing crowd pass without a second scene draw.
 const capacity=4,guests=new Float32Array(capacity*4),distances=new Float32Array(capacity)
 const active={value:0},frame=k.frame().elements.slice()
 m.onBeforeRender=()=>{
    const w=k.walkers
    active.value=0
    if(!w?.active||k.eco||k.eye.y>frame[13]+8)return
    const c=frame[0],s=frame[2]
    for(let i=0;i<w.stats.drawn;i++){
       const person=w.active[i]
       if(person?.aisle!=='ellis'||person.d>31||person.d<.461||abs(person.ground-frame[13])>.192)continue
       const u=person.x-frame[12],v=person.z-frame[14]
       const x=c*u+s*v,z=-s*u+c*v
       if(abs(hypot(x-X,z-Z)-R)>4.131&&(abs(x-strip)>4.177||z> -45||z< -121))continue
       let j=active.value
       while(j>0&&person.d<distances[j-1]){
          if(j<capacity){
             distances[j]=distances[j-1]
             for(let q=0;q<4;q++)guests[4*j+q]=guests[4*(j-1)+q]
          }
          j--
       }
       if(j>=capacity)continue
       distances[j]=person.d
       guests[4*j]=person.x;guests[4*j+1]=person.ground
       guests[4*j+2]=person.z;guests[4*j+3]=1.774*person.scale
       active.value=min(capacity,active.value+1)
    }
 }
 m.customProgramCacheKey=()=>'Ellis • etched stainless • guests 2'
 m.onBeforeCompile=s=>{
   s.uniforms.ellisGuestCount=active;s.uniforms.ellisGuests={value:guests}
   s.vertexShader='varying vec3 ellisRay;\n'+s.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nellisRay=position-cameraPosition;')
   s.fragmentShader='uniform vec4 ellisGuests[4]; uniform int ellisGuestCount; varying vec3 ellisRay;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 dir=normalize(ellisRay);
      vec3 n=inverseTransformDirection(normal,viewMatrix);
      vec3 r=reflect(dir,n);
      vec2 a=r.xz+.008*(cameraPosition.xz+ellisRay.xz);
      float branches=.051*sin(a.x*14.2+a.y*28.)+.028*sin(a.x*38.7-a.y*42.3);
      float sky=smoothstep(.012,.261,r.y+branches);
      float garden=smoothstep(-.348,.025,r.y+branches*.5);
      vec3 steel=mix(vec3(.293,.216,.152),vec3(.097,.119,.114),garden);
      steel=mix(steel,vec3(.643,.758,.889),sky);
      vec3 hit=cameraPosition+ellisRay;
      vec2 ray=r.xz/max(.001,length(r.xz));
      float occ=0.;
      for(int j=0;j<4;j++){
         if(j>=ellisGuestCount)break;
         vec4 p=ellisGuests[j];
         vec2 v=p.xz-hit.xz;
         float t=dot(v,ray);
         if(t<=.02||t>9.)continue;
         float h=(hit.y-p.y+t*r.y/max(.001,length(r.xz)))/p.w;
         float d=abs(v.x*ray.y-v.y*ray.x)/p.w;
         float radius=.062+.067*smoothstep(.313,.481,h)-.068*smoothstep(.769,.886,h);
         float blur=.045+.021*t;
         float alpha=(1.-smoothstep(radius-blur,radius+blur,d))*(1.-smoothstep(.957,1.+blur,h));
         occ=max(occ,alpha*(1.-smoothstep(5.,9.,t))*(.74+.13*smoothstep(.23,.8,h)));
      }
      steel=mix(steel,vec3(.039,.043,.048),occ);
      float edge=pow(1.-abs(dot(dir,n)),3.);
      float weight=smoothstep(.035,.636,dot(outgoingLight,vec3(.267,.61,.123)));
      outgoingLight=outgoingLight*.466+steel*diffuseColor.rgb*(.408+edge*.37+weight*.412);
      #include <opaque_fragment>
   `)
 }
 return m
}
function flagCloth(k){
 const {T}=k
 const map=k.tex(384,208,(g,w,h)=>{
    g.fillStyle='#e8e2d6';g.fillRect(0,0,w,h)
    g.fillStyle='#a22c32';for(let i=0;i<13;i+=2)g.fillRect(0,i*16,w,16)
    g.fillStyle='#263863';g.fillRect(0,0,153.6,112)
    g.fillStyle='#f2efde'
    for(let j=0;j<9;j++)for(let i=0;i<6-j%2;i++){
       let x=12.8+i*25.6+(j%2)*12.8,y=11.2+j*11.2
       g.beginPath()
       for(let a=0;a<10;a++){
          const r=a%2?1.797:4.316
          g.lineTo(x+r*sin(a*pi/5),y-r*cos(a*pi/5))
       }
       g.fill()
    }
 })
 return new T.MeshStandardMaterial({map,side:T.DoubleSide,roughness:.856})
}
function shade(k){
 const map=k.tex(96,96,(g,w,h)=>{
    const c=g.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2)
    c.addColorStop(0,'#24170cbb');c.addColorStop(.488,'#24170c53');c.addColorStop(1,'#20160e00')
    g.fillStyle=c;g.fillRect(0,0,w,h)
 })
 const m=new k.T.MeshBasicMaterial({map,transparent:true,depthWrite:false,opacity:.73})
 m.userData.noShadow=true
 return m
}
function build(k,lod,resources){
 const {box:B,rod,plane:P,group:G,add,T}=k,{site,flat,slab,lawn,granite}=resources
 const near=lod===0,far=lod===2,full=near&&!k.eco
 const stage=!far&&k.phases||((...steps)=>steps.forEach(fn=>fn()))
 const m=k.shared.ellisQuay??={}
 const deck=(x,z,w,d,h,mat=slab)=>P(x,h,z,w,d,mat,0,-pi/2)
 const strut=(x,z,u,v,y,w,h,mat)=>{
    const d=hypot(u-x,v-z)
    if(d>.002)B((x+u)/2,y,(z+v)/2,d,h,w,mat,atan2(z-v,u-x))
 }
 function sheet(positions,uv,indices,material){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
    if(uv)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setIndex(indices);g.computeVertexNormals();add(g,material);g.dispose()
 }
 function stripDeck(r1,r2,y,mat,start=-pi,end=pi){
    const n=ceil((end-start)*19),positions=[],uv=[],indices=[]
    for(let i=0;i<=n;i++){
       const a=start+(end-start)*i/n
       for(let d of [r1,r2]){
          const [x,z]=ring(a,d)
          positions.push(x,y,z);uv.push(x,-z)
       }
       const j=2*i
       if(i)indices.push(j-2,j-1,j,j,j-1,j+1)
    }
    sheet(positions,uv,indices,mat)
 }
 function card(x,z,a,id){
    if(!near)return
    G(x,.075,z,a,()=>{
       for(let t of both){
          B(t*.547,.443,0,.071,.906,.092,gun)
          B(t*.547,.049,0,.151,.097,.287,iron)
       }
       B(0,.98,0,1.419,.971,.118,gun,0,-.897)
       const geom=new T.PlaneGeometry(1.361,.91)
       const {uv}=geom.attributes
       for(let i=0;i<4;i++)uv.setXY(i,(uv.getX(i)+id%2)/2,(uv.getY(i)+2-floor(id/2))/3)
       add(geom.rotateX(-.897).translate(0,1.036,.044),m.guide);geom.dispose()
    })
 }
 function link(a,b,y=.629,sag=.174){
    const n=full?4:2
    let [x,z]=a,h=y
    for(let j=1;j<=n;j++){
       const t=j/n,u=a[0]+t*(b[0]-a[0]),v=a[1]+t*(b[1]-a[1]),l=y-4*sag*t*(1-t)
       rod(x,h,z,u,l,v,.0132,iron,3)
       x=u;z=v;h=l
    }
 }
 function stake([x,z]){
    B(x,.352,z,.056,.633,.056,gun)
    if(full)B(x,.672,z,.081,.042,.081,iron)
 }

 // Canted pairs of steel plates meet over a continuous granite plinth.
 // Tangential faces have a narrow reveal at each plate joint.
 function panel(x,z,a,w,start,end){
    G(x,0,z,a,()=>{
       if(far){B(0,.998,0,w,1.868,.329,brushed);return}
       B(0,.232,0,w-.015,.353,.669,near?granite:ash)
       B(0,1.108,0,w-.005,1.482,near?.154:.246,near?slate:brushed)
       B(0,1.877,0,w-.009,.061,.182,brushed)
       if(!near)return
       for(let t of both){
          P(0,1.13,t*.1681,w-.011,1.494,m.etching,t<0?pi:0,-.12)
          B(0,.418,t*.269,w-.013,.027,.044,gun)
          if(t<0&&!start||t>0&&!end)continue
          const u=t*(w/2-.011)
          sheet([u,.376,-.259,u,.376,.259,u,1.877,-.079,u,1.877,.079],null,
             t>0?[0,2,1,1,2,3]:[0,1,2,1,3,2],brushed)
       }
    })
 }
 function arc(a,b){
    const n=ceil((b-a)*R/(far?4.81:1.24)),step=(b-a)/n,w=2*(R-.231)*Math.tan(step/2)
    for(let i=0;i<n;i++){
       const t=a+(i+.5)*step,[x,z]=ring(t)
       panel(x,z,t,w,i===0,i===n-1)
    }
    if(!near)return
    const count=ceil((b-a)*34.124/2.193)
    let last
    for(let i=0;i<=count;i++){
       const t=a+(b-a)*i/count,p=ring(t,34.124)
       stake(p)
       if(last)link(last,p)
       last=p
    }
 }
 function paving(){
    if(near)k.flush()
    stripDeck(inner,outer,.086,slab)
    const circle=new T.CircleGeometry(inner,128)
    circle.rotateX(-pi/2).translate(X,.046,Z)
    const {position,uv}=circle.attributes
    for(let i=0;i<position.count;i++)uv.setXY(i,position.getX(i),-position.getZ(i))
    add(circle,lawn);circle.dispose()
    // Inset walks have discrete elevations to avoid fighting with the
    // older seawall cap, approach walk and central grass.
    deck(strip,-79.46,8.222,80.158,.086)
    deck(46.035,-37.977,3.776,14.933,.069)
    // Continue the accessible northbound visitor route across the lawn.
    // A few worn grass strands soften the tread without a paved dead end.
    if(near){
       const p=window.HarborPlants(k,1,1923),random=k.rng(1923)
       for(let i=0;i<314;i++){
          const x=44.156+3.71*random(),z=-45.631-51.089*random()
          p.spray(3,x,.054,z,.31+.43*random(),.033+.044*random(),tau*random(),.062,0xa9aa62)
       }
       p.flush()
    }
    deck(56.91,-30.792,68.244,6.143,.072)
    flat([[72.673,-112.84],[84.163,-121.593],[90.822,-121.51],[90.582,-105.637],[80.943,-101.331]],.062,slab)
    flat([[20.553,-39.55],[16.519,-44.413],[11.754,-50.677],[17.037,-54.641],[24.622,-45.32],[33.673,-42.335],[40.85,-39.61],[45.773,-32.013],[29.473,-32.24]],.045,slab)
    flat([[69.825,-43.391],[85.185,-59.846],[92.157,-70.229],[93.527,-53.434],[88.968,-34.201],[80.232,-37.878]],.041,slab)
    if(!near)return
    stripDeck(33.534,34.777,.062,0x5d653d)
    stripDeck(inner,inner+.222,.104,putty)
    stripDeck(outer-.221,outer,.103,putty)
    stripDeck(R-.619,R+.623,.109,ash)
    // The dark core under the steel prevents flashes of grass through
    // its joints. Expansion cuts stop before the coping band.
    for(let j=0;j<93;j++){
       const t=j*tau/93
       for(let [r1,r2] of [[inner+.222,R-.622],[R+.623,outer-.221]])strut(...ring(t,r1),...ring(t,r2),.093,.013,.009,ash)
    }
    for(let j=0;j<21;j++){
       const z=-117+j*3.711
       deck(strip,z,8.191,.016,.098,ash)
    }
    for(let t of both)deck(strip+t*4.028,-79.46,.16,80.154,.106,putty)
    for(let [x,z,a,i] of posters)if(i!==4)card(x,z,a,i)
    for(let [x,z,a] of benches)if(z<0)site.bench(x,z,a)
 }
 function straightWall(){
    for(let [a,b] of straight){
       const n=ceil((b-a)/(far?6.41:1.24)),w=(b-a)/n
       for(let i=0;i<n;i++)panel(strip,a+(i+.5)*w,-pi/2,w,i===0,i===n-1)
    }
    if(!near)return
    for(let t of both)for(let z of [-47.223,-73.276,-92.845,-116.872])site.light(strip+t*3.82,z)
 }
 function fort(){
    if(far)return
    flat(ruins,.08,0x75695a)
    const random=k.rng(1812)
    for(let j=0;j<ruins.length;j++){
       const [a,b]=ruins[j],[u,v]=ruins[(j+1)%ruins.length]
       const d=hypot(u-a,v-b),n=ceil(d/2.01)
       strut(a,b,u,v,.15,.228,.258,ash)
       for(let y of [.286,.975,1.039])strut(a,b,u,v,y,.042,.047,iron)
       if(!near)continue
       const bars=n*(full?10:6)
       for(let i=0;i<bars;i++){
          const w=i%floor(bars/n)===0?.071:.029
          B(a+(u-a)*i/bars,.622,b+(v-b)*i/bars,w,.905,w,iron)
       }
    }
    // A broken masonry foundation remains in situ inside the enclosure.
    for(let [x,z,d,a] of [[53.74,-54.456,8.382,-.755],[55.971,-51.416,6.038,.541],[51.268,-53.578,6.131,1.503]]){
       G(x,0,z,a,()=>{
          B(0,.248,0,d,.351,1.319,0x534b43)
          if(!near)return
          for(let j of [-1,0,1]){
             let x=-d/2
             for(let i=0;x<d/2-.034;i++){
                const w=min(d/2-x,.448+random()*.63),h=.151+random()*.232
                B(x+w/2,.291+h/2,j*.462,w-.021,h,.427,
                  [0x91816b,0x6d655b,0x8c857b,0x927359,0x746256][floor(random()*5)],random()*.089-.045,random()*.084-.043)
                x+=w
             }
          }
       })
    }
    if(near)for(let j=0;j<(full?164:61);j++){
       const x=49.431+random()*12.91,z=-60+random()*13
       if(CityGeo.contains(ruins,x,z))B(x,.118,z,.134+random()*.225,.071+random()*.132,.233,0x988d7e,random()*pi,random()*.429)
    }
 }
 function wallGardens(){
    if(far)return
    const planted=near&&k.world?.motion?.t?.planted
    if(planted)planted(plants,{name:'Ellis Island • East Lawn'})
    else{
       // Match trunks in the middle view so the plate seams and the
       // paths stay legible as the user approaches from the water.
       const p=window.HarborPlants(k,1,1991)
       for(const [x,,z,h] of plants)p.tree(x,z,h/10)
       p.flush()
    }
    if(!near)return
    const random=k.rng(2001),p=window.HarborPlants(k,1,1997)
    for(let [x,y,z,h,r,d] of plants){
       if(inside(x,z,terrace)){
          deck(x,z,1.554,1.554,.117,0x554433)
          for(let s of both){
             B(x+s*.813,.144,z,.112,.118,1.729,ash)
             B(x,.144,z+s*.812,1.503,.118,.106,ash)
          }
       }
       if(full)deck(x,z,4.59,4.59,y+.032,m.shade)
       for(let j=0;j<(full?13:6);j++){
          const t=random()*tau,w=.163+random()*.814
          p.spray(3,x+sin(t)*w,y,z+cos(t)*w,.687,.25+.39*random(),t,.131,0x96a054)
       }
    }
    for(let i=0;i<(full?383:179);i++){
       const t=random()*tau-pi
       if(inGate(t,-.019))continue
       const [x,z]=ring(t,32.689+random()*1.109)
       p.spray(2,x,.061,z,1.118,.37+random()*.461,t+.577,.276,0x8e9c52)
       p.spray(3,x,.059,z,.812,.317+random()*.352,t-.821,.254,0xa3af57)
    }
    p.flush()
    for(let [a,b] of sections){
       const n=ceil((b-a)*R/15)
       for(let i=0;i<n;i++){
          const t=a+(i+.5)*(b-a)/n
          if(t>.119&&t<.587||t>1.71&&t<2.789)continue
          site.light(...ring(t,33.581))
       }
    }
    k.flush()
 }

 function terraceFloor(){
    deck((terrace[0]+terrace[2])/2,(terrace[1]+terrace[3])/2,terrace[2]-terrace[0],terrace[3]-terrace[1],.099)
    deck(90.773,-10.892,5.028,73.437,.078)
    flat([[87.946,25.983],[120.043,-6.421],[134.624,-16.413],[129.943,-23.893],[121.771,-17.695],[116.817,-11.242],[87.874,17.618]],.074,slab)
    flat([[89.313,-38.104],[97.162,-34.641],[128.614,-24.943],[131.745,-17.183],[118.972,-19.142],[91.291,-29.393]],.059,slab)
    if(far)return
    if(!near)return
    for(let j=0;j<17;j++)deck(79.47,-25.723+j*3.196,18.644,.017,.109,ash)
    for(let j=0;j<6;j++)deck(70.411+3.28*j,-.176,.015,51.65,.111,ash)
    // Warm silver concrete rounds mounted on reinforced piers.
    for(let [x,z,a] of tables){
       const top=.948
       if(full)deck(x,z,3.671,3.671,.122,m.shade)
       rod(x,.092,z,x,top-.064,z,.162,ash,6)
       rod(x,top-.111,z,x,top,z,.774,putty,full?14:10)
       if(full)rod(x,top,z,x,top+.021,z,.761,cream,14)
       for(let j=0;j<4;j++){
          const u=x+1.087*sin(a+j*pi/2),v=z+1.087*cos(a+j*pi/2)
          rod(u,.093,v,u,.58,v,.126,ash,5)
          rod(u,.524,v,u,.618,v,.236,putty,full?10:7)
       }
    }
    for(let [x,z,t] of benches)if(z>0)site.bench(x,z,t)
    for(let [x,z] of [[67.889,24.889],[68.038,-23.886],[86.436,-23.895],[85.331,23.878]])site.trash(x,z)
 }
 function sculptureGarden(){
    if(far)return
    deck(77.648,-34.347,14.379,5.12,.117,0x66553e)
    if(!near)return
    for(let t of both){
       for(let j=0;j<7;j++){
          const x=70.442+j*2.054,z=-34.347+t*2.464
          stake([x,z]);link([x,z],[x+2.054,z])
       }
       for(let j=0;j<2;j++){
          const x=77.631+t*7.189,z=-36.811+j*2.464
          stake([x,z]);link([x,z],[x,z+2.464])
       }
       stake([84.82,-34.347+t*2.464])
    }
    // Original abstract travelers, in cast stone. Their simple coats,
    // bowed silhouettes and suitcases are intentionally unlettered.
    const random=k.rng(1971)
    for(let [x,z,a,scale,suit] of [[71.953,-33.927,.389,.933,1],[75.334,-34.367,-.128,1.009,-1],[77.811,-33.939,-.518,.856,1],[80.084,-34.417,.717,1.094,-1],[83.198,-33.786,-.315,.929,1]]){
       G(x,.125,z,a,()=>{
          const c=scale>1?0x463f37:0x594f47
          B(0,.203,0,1.321,.419,1.099,ash)
          B(0,.434,0,1.288,.064,1.078,0x7b766c)
          B(0,.239,.555,.416,.148,.022,bronze)
          for(let s of both){
             rod(s*.113,.441,0,s*.122,.972*scale,0,.088,c,6)
             B(s*.124,.494,.049,.18,.111,.286,c)
          }
          const p=[],ids=[],n=9
          let j=0
          for(let [y,w,d,dx,dz] of [[.767,.291,.208,.006,0],[1.309,.227,.159,.016,.028],[1.735,.284,.166,.052,.058],[1.819,.174,.118,.065,.055],[1.866,.098,.086,.087,.077],[2.013,.169,.158,.096,.117],[2.16,.139,.109,.115,.134],[2.189,.008,.008,.109,.133]]){
             for(let i=0;i<n;i++){
               const t=tau*i/n,s=.867+random()*.233
               p.push(dx+w*s*sin(t),scale*y+.061,dz+d*s*cos(t))
               if(j>0){
                  const u=(j-1)*n+i,v=(j-1)*n+(i+1)%n
                  ids.push(u,v,u+n,u+n,v,v+n)
               }
             }
             j++
          }
          sheet(p,null,ids,c)
          for(let s of both){
             let v=s===suit?.383:.258
             rod(s*.199,1.731*scale,.06,s*v,1.18*scale,.114,.089,c,6)
             rod(s*v,1.18*scale,.114,s*(v+.027),1.07*scale,.129,.078,c,5)
          }
          B(suit*.427,.783*scale,.136,.23,.418*scale,.515,0x393531)
          for(let s of both)B(suit*.427,.781*scale,.136+.141*s,.249,.429*scale,.031,c)
          rod(suit*.427,.941*scale,.11,suit*.427,1.127*scale,.118,.032,gun,5)
          if(full)deck(0,0,2.218,1.852,.014,m.shade)
       })
    }
 }
 function cafe(){
    if(far)return
    G(62.654,.079,-10.03,pi/2,()=>{
       B(0,.539,0,5.798,1.079,2.446,0x5a5750)
       B(0,1.745,-.371,5.61,1.613,1.764,0x354349)
       B(0,2.886,0,6.171,.513,2.756,pine)
       B(0,3.147,0,6.31,.122,2.864,gun)
       if(!near)return
       B(0,1.122,1.18,5.916,.129,.611,brushed)
       B(0,.159,1.22,5.759,.207,.061,gun)
       for(let j=0;j<23;j++)B(-2.752+j*.248,.661,1.222,.032,.777,.041,0x716e68)
       for(let j=-2;j<=2;j++){
          B(j*1.427,1.899,1.076,.074,1.503,.091,pole)
          if(j===0)continue
          const u=j>0?j-.5:j+.5
          B(u*1.427,2.132,.544,1.283,.658,.063,iron)
          for(let i=0;i<5;i++)B(u*1.427,1.932+.097*i,.584,.973-.06*i,.021,.018,cream)
       }
       for(let j=0;j<31;j++){
          B(-3.01+j*.201,2.594,1.337,.196,.079,1.212,j%2?pine:0x2a4840,0,.343)
          B(-3.01+j*.201,2.289,1.902,.198,.201,.051,j%2?pine:0x2a4840)
       }
       site.sign(0,2.891,1.393,0,1.931,'CAFÉ')
    })
 }
 function mast(){
    G(flagX,0,flagZ,0,()=>{
       rod(0,.029,0,0,.093,0,7.246,slab,32)
       rod(0,.093,0,0,.23,0,2.911,ash,12)
       rod(0,.23,0,0,.41,0,2.411,putty,12)
       rod(0,.409,0,0,.61,0,1.981,cream,12)
       rod(0,.602,0,0,1.092,0,.772,slate,10)
       rod(0,1.088,0,0,23.515,0,.106,brushed,8)
       if(!far){
          for(let y of [1.234,1.621,1.761])rod(0,y,0,0,y+.143,0,.182,brushed,8)
          for(let s of both)rod(.123,1.562,.049*s,.139,23.407,.079*s,.012,cream,4)
          k.sphere(0,23.612,0,.173,.173,.173,bronze)
       }
       const p=[],uv=[],ids=[],n=near?27:8,rows=near?9:3
       for(let j=0;j<=rows;j++)for(let i=0;i<=n;i++){
          const u=i/n,v=j/rows,a=11.72*u+1.381*v+.53*sin(v*5.411+u*2.66),wave=sin(a)*(.221+.241*u)
          p.push(.104+u*5.3,23.341-2.934*v-.671*u+wave*.168,wave*(1-Math.exp(-u*12))-.761*u)
          uv.push(u,1-v)
          if(i&&j){
             const s=j*(n+1)+i
             ids.push(s-n-2,s-1,s,s-n-2,s,s-n-1)
          }
       }
       sheet(p,uv,ids,far?red:m.flag)
    })
    if(near)k.flush()
 }

 function boarding(){
    if(!near)return
    card(...posters[4])
    // The P-shaped handrails leave a continuous passage between the
    // canopy and the historic quay. Keep the two ferry lanes ungated.
    for(let [x,z,w,d] of booths){
       G(x,.058,z,pi,()=>{
          B(0,.611,0,w,1.218,d,0xd7d2c0)
          B(0,1.902,0,w-.108,1.467,d-.122,0x415154)
          B(0,2.831,0,w,.397,d,0xf1ebde)
          B(0,3.113,0,w+.287,.182,d+.313,0x647579)
          B(0,3.22,0,w+.183,.07,d+.226,0x475c5f)
          for(let t of both){
             const a=t*(w/2-.072)
             B(a,1.57,0,.127,2.818,.116,cream)
             for(let s of both){
                const b=s*(d/2-.061)
                B(a,1.52,b,.129,2.833,.121,brushed)
                B(a*.38,1.928,b,.09,1.402,.102,cream)
             }
             B(0,1.237,t*d/2,w+.061,.087,.137,putty)
             B(0,2.542,t*d/2,w+.061,.087,.119,putty)
          }
          for(let j=0;j<14;j++)B((j-6.5)*(w-.141)/14,.659,d/2,.063,1.073,.056,cream)
          B(0,1.164,d/2+.171,w+.117,.088,.632,pole)
          site.sign(0,2.814,d/2+.074,0,1.827,x<0?'FERRIES':'INFORMATION')
       })
    }
    for(let [a,b] of [[-129.024,-104.55],[-70.313,-51.187],[-38.265,-26.171],[16.992,25.535],[42.653,54.313],[58.432,72.527]]){
       const z=67.334,n=ceil((b-a)/2.164)
       for(let i=0;i<=n;i++){
          const x=a+(b-a)*i/n
          B(x,.641,z,.054,1.096,.067,gun)
          B(x,.177,z,.146,.167,.138,gun)
       }
       for(let y of [.331,.701,1.166])B((a+b)/2,y,z,b-a+.097,.039,.049,slate)
       if(full)for(let i=0;i<n;i++)for(let j=1;j<7;j++)B(a+(b-a)*(i+j/7)/n,.728,z,.018,.841,.019,slate)
    }
    for(let [x,z] of [[-46.913,66.927],[-69.29,66.551],[-105.727,66.851],[16.851,66.958],[43.063,66.872],[78.434,66.781]]){
       site.light(x,z)
       const d=new T.TorusGeometry(.289,.068,7,23)
       add(d.translate(x,.973,z-.152),0xc64e27);d.dispose()
       for(let a of both){
           B(x+a*.287,.973,z-.152,.14,.107,.128,cream)
           B(x,.973+a*.289,z-.152,.107,.14,.128,cream)
       }
    }
 }
 function arrivals(){
    if(far)return
    for(let t of both){
       const x=1.76+5.95*t
       for(let j=0;j<9;j++){
          const z=26.71+j*3.2
          B(x,.741,z,.649,1.326,.691,granite)
          B(x,.188,z,.734,.197,.761,ash)
          B(x,1.426,z,.694,.159,.746,putty)
          if(!near)continue
          B(x,1.555,z,.479,.111,.452,bronze)
          B(x,1.706,z,.271,.214,.282,red)
          B(x,4.422,z,.314,.314,.281,red)
          for(let s of both){
             if(j+s<0||j+s>8)continue
             rod(x,3.443,z,x,4.495,z+s*.983,.048,red,5)
             B(x,4.371,z+s*.935,.142,.247,.137,red)
             B(x+s*.179,1.641,z,.035,.068,.033,gun)
          }
          rod(x-t*2.674,4.491,z,x-t*4.749,6.542,z,.032,gun,5)
          rod(x-t*5.92,4.502,z,x-t*2.874,5.793,z,.029,red,5)
          if(j%2===0){
             B(x-t*.321,3.443,z,.528,.078,.111,gun)
             B(x-t*.524,3.541,z,.092,.243,.086,gun)
             rod(x-t*.524,3.587,z,x-t*.524,3.689,z,.201,gun,8)
             k.sphere(x-t*.524,3.841,z,.191,.211,.189,0xe2dfce)
          }
          if(full)deck(x,z,1.726,1.816,.097,m.shade)
       }
       if(near){
          for(let j=1;j<9;j++)B(1.76+t*(j/9)*6.023,7.237-j*.297,39.47,.045,.068,25.953,red)
          for(let j=0;j<8;j++){
             const z=28.31+j*3.2
             B(1.76+t*2.94,5.969,z,6.578,.061,.057,red,0,0,-.43*t)
             rod(1.76+5.77*t,4.572,z-1.6,1.76+t*3.06,5.812,z+1.6,.022,gun,4)
             rod(1.76+5.77*t,4.572,z+1.6,1.76+t*3.06,5.812,z-1.6,.022,gun,4)
          }
       }
    }
    if(near){
       B(1.76,7.301,39.471,.254,.161,26.307,red)
       for(let j=0;j<9;j++){
          const z=26.71+j*3.2
          B(1.76,5.8,z,.168,2.841,.167,red)
          B(1.76,4.436,z,.317,.217,.187,red)
       }
    }
 }
 function borders(){
    if(!near)return
    const rng=k.rng(1900),p=window.HarborPlants(k,1,1900)
    const heads=Array.from({length:4},()=>[[],[]]),tints=[0xd64c4f,0xee768d,0xf0c0b5,0xb93930]
    function bloom(x,y,z,r,c){
       const [pos,ids]=heads[c]
       const j=pos.length/3
       pos.push(x,y+r*.69,z)
       for(let i=0;i<5;i++){
          const t=tau*i/5
          pos.push(x+r*sin(t),y+r*.27*sin(t*2),z+r*cos(t))
          ids.push(j,j+i+1,j+(i+1)%5+1)
       }
    }
    for(let [a,b,c,d] of frontBeds){
       const x=(a+c)*.5,z=(b+d)*.5,t=x>1.76?1:-1
       for(let s of both){
          B(x+(c-a)*.5*s,.154,z,.16,.142,d-b+.17,ash)
          B(x,.154,z+(d-b)*.5*s,c-a-.185,.144,.164,ash)
       }
       const u=x-2.935*t
       deck(u,z,2.31,d-b-.449,.143,0x543d29)
       for(let j=0;j<(full?197:112);j++){
          const X=u+(rng()-.5)*1.991,Z=b+.316+rng()*(d-b-.632),h=.253+rng()*.353,a=rng()*tau
          p.spray(j%2?2:3,X,.159,Z,.733,h,a,.081,0x809343)
          p.spray(3,X,.155,Z,.667,h+.095,a+1.413,.129,0x8a9a59)
          const color=(floor((Z-b)/3)+floor(rng()*2))%4
          for(let i=0;i<3;i++)bloom(X+.36*(rng()-.5),h+.112+rng()*.116,Z+.38*(rng()-.5),.058+.059*rng(),color)
       }
       for(let j=0;j<8;j++){
          const v=b+1.543+j*3.156
          for(let i=0;i<14;i++){
             const a=rng()*tau,r=.955*rng()
             p.spray(2,x+2.618*t+r*sin(a),.116,v+r*cos(a),1.36,.653+.411*rng(),a,.216,0x718841)
          }
       }
    }
    p.flush()
    for(let i=0;i<heads.length;i++)sheet(heads[i][0],null,heads[i][1],tints[i])
    k.flush()
 }
 stage(function metal(){
    if(near){
       m.etching??=engraving(k)
       m.guide??=guide(k)
       m.shade??=shade(k)
    }
    if(!far)m.flag??=flagCloth(k)
 },paving)
 for(let [a,b] of sections)stage(function plates(){arc(a,b)})
 stage(straightWall,fort,wallGardens,terraceFloor,sculptureGarden,cafe,mast,boarding,arrivals,borders)
}
window.EllisWaterfront={build,walk,block}
})()
