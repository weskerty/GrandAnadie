// Procedural street fleet. Reuses the custom shell sweeps of our village
// vehicles, with a different wheelbase, cabin and body package for SUVs.
// Northbound base mesh, along -Z. Local radiator axis X, driver's left Y, up Z.
// Direction of travel follows NYC CSCL (https://data.cityofnewyork.us/d/inkn-q76z),
// as reconciled to PLAN.md by the street props module. Skip longitudinal
// parking close to the DEP hydrants (https://data.cityofnewyork.us/d/5bgh-vtsn).
// Designs, fleet locations, drivers, plates and trade names are illustrative.
// NYC yellow cab identifiers follow the layout in TLC's passenger guide
// https://www.nyc.gov/site/tlc/passengers/your-ride.page and chapter 58.
// Measure all four patches on the walking surface. Resolve pitch and camber
// in the local road frame, then let independent wheel travel absorb the small
// twist on triangles straddling a grade break. Simulation poses stay intact.
window.parts.carBed=function carBed(k,q){
 const {x,z,dx,dz}=q
 if(!k.height||!Number.isFinite(dx+dz))return null
 const bed=q.bed??(q.bed={matrix:new k.T.Matrix4(),load:new Float32Array(4)})
 if(bed.x===x&&bed.z===z&&bed.dx===dx&&bed.dz===dz)return bed
 bed.x=x;bed.z=z;bed.dx=dx;bed.dz=dz
 const m=q.shell===15?1:q.model,L=.5*q.len,truck=m===5||m===6,hatch=m===2
 const front=q.bus?3.63:truck?L-.88:L*(hatch?.641:m===0||m===4||m===8?.628:.598)
 const rear=q.bus?2.72:truck?L-(q.shell===14?2.11:1.18):L*(hatch?.664:.591)
 const w=q.width*.5-(q.bus?.173:truck?.184:.133)
 const h=(a,b)=>k.height(x+dx*a-dz*b,z+dz*a+dx*b)
 const fl=h(front,-w),fr=h(front,w),rl=h(-rear,-w),rr=h(-rear,w)
 const f=(fl+fr)*.5,r=(rl+rr)*.5
 const slope=(f-r)/(front+rear),bank=(fr-fl+rr-rl)/(4*w)
 // Traffic can cross a steep terrain transition while a parking stall on
 // the same face must still fail the original slope and travel tests.
 const limit=q.active&&!q.bus?.236:.19
 const clamp=v=>Math.max(-limit,Math.min(limit,v))
 const p=clamp(slope),b=clamp(bank),y=r+p*rear
 const u=1/Math.sqrt(1+p*p),v=1/Math.sqrt(1+p*p+b*b),a=p*b*u*v,c=v/u
 const xx=-dz*c-dx*a,xz=dx*c-dz*a,xy=b*u*v
 const yx=(dz*b-dx*p)*v,yz=(-dx*b-dz*p)*v
 bed.matrix.set(xx,yx,-dx*u,x, xy,v,-p*u,y, xz,yz,-dz*u,z, 0,0,0,1)
 bed.valid=Math.max(Math.abs(slope),Math.abs(bank))<.195
 const patch=(i,d,t)=>{
  const X=x+xx*t+dx*u*d-.145*yx,Z=z+xz*t+dz*u*d-.145*yz
  const error=k.height(X,Z)-.145-(y+xy*t+p*u*d-.145*v)
  if(Math.abs(error)>.067)bed.valid=false
  // The suspension moves along the tilted local Y axis. Resolve the
  // lateral offset this introduces on steep or twisted road surfaces.
  let travel=error*v
  if(Math.abs(error)>.002&&v<.9999){
   const actual=k.height(X+yx*travel,Z+yz*travel)-.145
   travel+=(actual-(y+xy*t+p*u*d+(travel-.145)*v))*v
  }
  bed.load[i]=Math.max(-.072,Math.min(.072,travel))
 }
 patch(0,front,-w);patch(1,front,w);patch(2,-rear,-w);patch(3,-rear,w)
 return bed
}
// DOT curb markers share one small atlas. Each sign, folded channel,
// bolt and perforation is a single opaque mesh with no polygon offsets.
window.parts.taxiSigns=function(k){
 const {T}=k,pool=[],shapes=[]
 const atlas=k.tex(768,352,c=>{
  c.fillStyle='#fff';c.fillRect(0,0,768,352)
  for(let r=0;r<2;r++)for(const arrow of [-1,0,1]){
   c.save();c.translate((1+arrow)*256,r*176)
   c.lineCap='round';c.lineJoin='round'
   const red=r?'#b52149':'#af1432'
   c.lineWidth=4;c.strokeStyle=red;c.strokeRect(8,8,240,160)
   c.fillStyle=red;c.fillRect(15,15,72,75)
   c.fillStyle=c.strokeStyle='#fff';c.lineWidth=4
   if(r){
    c.fillRect(27,51,48,17)
    c.beginPath();c.moveTo(31,51);c.lineTo(37,35);c.lineTo(65,35);c.lineTo(71,51);c.stroke()
    for(const x of [31,63])c.fillRect(x,68,8,7)
    c.fillRect(44,28,14,5)
    c.fillStyle=red
    for(const x of [34,68]){c.beginPath();c.arc(x,58,3,0,6.284);c.fill()}
   }else{
    c.beginPath();c.arc(49,29,7,0,6.284);c.fill()
    c.lineWidth=7
    for(const [x,y,a,b] of [[49,41,49,58],[49,41,35,55],[49,43,72,23],[49,58,38,79],[49,58,60,79]]){
     c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke()
    }
   }
   c.fillStyle=c.strokeStyle=red
   const type=(s,y,h)=>{c.font='bold '+h+'px Arial';c.fillText(s,95,y,146)}
   if(r){type('Taxi Relief',37,29);type('Stand',64,29);type('1 Hour Limit',89,23)}
   else {type('Taxi',50,39);type('Stand',85,39)}
   c.font='bold 19px Arial';if(!r)c.fillText('No Standing',19,116,198)
   if(!r)c.fillText('Except Taxis',19,137,189)
   const y=r?132:152
   c.lineWidth=6;c.beginPath();c.moveTo(24,y);c.lineTo(229,y);c.stroke()
   for(const s of [-1,1])if(!arrow||s===arrow){
    const x=s<0?20:234
    c.beginPath();c.moveTo(x,y);c.lineTo(x-s*22,y-9);c.lineTo(x-s*22,y+9);c.fill()
   }
   c.restore()
  }
 },true)
 atlas.anisotropy=4
 const material=new T.MeshStandardMaterial({map:atlas,vertexColors:true,roughness:.59,metalness:.071})
 material.name='Taxi stand · enamel and steel'
 function shape(id){
  const pos=[],uv=[],col=[],idx=[]
  const color=new T.Color()
  const u=(id%3)*256,v=Math.floor(id/3)*176
  function point(x,y,z,tx=3,ty=3){
   pos.push(x,y,z);col.push(color.r,color.g,color.b);uv.push((u+tx)/768,1-(v+ty)/352)
  }
  function face(a,b,c,d){
   const i=pos.length/3
   point(...a);point(...b);point(...c);point(...d)
   idx.push(i,i+1,i+2,i,i+2,i+3)
  }
  function box(x,y,z,w,h,d,tint,printed=false){
   const X=x+w*.5,Y=y+h*.5,Z=z+d*.5
   x-=w*.5;y-=h*.5;z-=d*.5
   color.setHex(tint)
   if(!printed)face([x,y,Z],[X,y,Z],[X,Y,Z],[x,Y,Z])
   face([X,y,z],[x,y,z],[x,Y,z],[X,Y,z])
   face([X,y,Z],[X,y,z],[X,Y,z],[X,Y,Z]);face([x,y,z],[x,y,Z],[x,Y,Z],[x,Y,z])
   face([x,Y,Z],[X,Y,Z],[X,Y,z],[x,Y,z]);face([x,y,z],[X,y,z],[X,y,Z],[x,y,Z])
  }
  function disk(x,y,z,r,tint,n=8){
   const i=pos.length/3
   color.setHex(tint);point(x,y,z)
   for(let a=0;a<n;a++){const phi=a*6.283185307/n;point(x+r*Math.cos(phi),y+r*Math.sin(phi),z);idx.push(i,i+1+a,i+1+(a+1)%n)}
  }
  const top=2.623
  box(0,1.29,-.009,.069,2.666,.019,0x48534f)
  for(const x of [-.032,.032])box(x,1.29,.009,.005,2.665,.027,0x34403b)
  box(0,.078,.001,.087,.157,.052,0x313834)
  for(let j=0;j<34;j++)disk(0,.186+j*.061,.0012,.008,0x171d1c,6)
  const y=top-.196,W=.244,H=.168
  // The print is the front surface, so the backing can never clip it.
  box(0,y,.029,W*2,H*2,.012,0xbfc6c4,true)
  color.setHex(0xffffff)
  face([-W,y-H,.035,2,174],[W,y-H,.035,254,174],[W,y+H,.035,254,2],[-W,y+H,.035,2,2])
  for(const b of [y-.093,y+.103]){
   disk(0,b,.0357,.0085,0x626665);disk(0,b,.0366,.0052,0xcbd0cf,6)
   box(0,b,-.025,.021,.022,.019,0x6d7572)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere()
  return g
 }
 let count=0
 return {put(p,h){
  const id=(p.relief?3:0)+1+p.arrow
  const geo=shapes[id]??=shape(id)
  let mesh=pool[count++]
  if(!mesh){
   mesh=new T.Mesh(geo,material);mesh.matrixAutoUpdate=false;mesh.receiveShadow=true
   mesh.name='Taxi stand · curb plate'
   pool.push(mesh);k.scene.add(mesh)
  }
  mesh.geometry=geo;mesh.visible=true
  mesh.matrix.makeRotationY(p.yaw).setPosition(p.x,h,p.z);mesh.matrixWorldNeedsUpdate=true
 },commit(){
  for(let i=count;i<pool.length;i++)pool[i].visible=false
  count=0
 },destroy(){
  for(const m of pool)m.removeFromParent()
  for(const g of shapes)g?.dispose()
  material.dispose();atlas.dispose()
 }}
}
// Cabin portraits share the street's registered albedo map. The same
// eye, nose and lip anchors fit two separate head profiles. Preserve the
// actor's complexion, including at the ear and neck, when turning away.
window.parts.vehicleFaces=function(T,sh){
 if(typeof document==='undefined'||typeof document.createElementNS!=='function')return
 const study=window.parts.faceAtlas?.(T)
 if(!study)return
 const {texture,ready,register,swatches}=study
 Object.assign(sh.uniforms,{
   vfArt:{value:texture},vfReady:ready,
   vfEyes:{value:new Float32Array(register.flatMap(p=>p.slice(0,4)))},
   vfLip:{value:new Float32Array(register.flatMap(p=>p.slice(4)))},
   vfBase:{value:new Float32Array(swatches.flat().map(v=>v/255))}
 })
 return {
  vertex:`
   uniform vec4 vfEyes[16],vfLip[16];
   varying vec4 vfPanel;
   vec4 vfFit(float tile,vec2 p,float front,float blink){
     int i=int(clamp(tile,0.,15.));
     vec4 eyes=vfEyes[i],lip=vfLip[i];
     float level=mix(eyes.z,eyes.w,clamp(.5+15.625*p.x,0.,1.));
     float crown=max(0.,p.y),chin=max(0.,-.062-p.y);
     float bridge=clamp(-p.y/.037,0.,1.),jaw=clamp((-.037-p.y)/.025,0.,1.);
     float axis=mix(mix((eyes.x+eyes.y)*.5,lip.x,bridge),lip.z,jaw);
     float span=(eyes.y-eyes.x)*(1.-.25*smoothstep(.0,.038,chin));
     float x=axis-span*15.625*p.x*(1.-.085*smoothstep(.038,.069,abs(p.x)));
     float y=mix(mix(level,lip.y,bridge),lip.w,jaw)-crown*1562.+chin*1690.;
     float edge=abs(p.x)+.022*smoothstep(.0,.034,chin);
     float mask=front*(1.-smoothstep(.046,.073,edge))*(1.-smoothstep(.029,.064,crown))
         *(1.-smoothstep(.014,.031,chin));
     float orb=(1.-smoothstep(.009,.025,abs(abs(p.x)-.032)))*(1.-smoothstep(.003,.014,abs(p.y)));
     return vec4(vec2(x,1254.-y)/1254.,tile+.5+.38*orb*(1.-2.*blink),mask);
   }
  `,
  fragment:`
   uniform sampler2D vfArt;
   uniform float vfReady;
   uniform vec3 vfBase[16];
   varying vec4 vfPanel;
   vec3 vfShade(vec3 skin,vec3 drawn){
     float weight=vfReady*vfPanel.w;
     if(weight<.001)return drawn;
     vec3 tint=texture2D(vfArt,vfPanel.xy,-.23).rgb;
     vec3 ratio=tint/vfBase[int(clamp(vfPanel.z,0.,15.))];
     vec3 fitted=skin*min(vec3(2.43),ratio*ratio);
     // Keep the sclera and pupil independent of the skin palette. The
     // narrowed eyelid briefly covers both during the driver's blink.
     float lid=(fract(vfPanel.z)-.5)*2.63158;
     fitted=mix(fitted,tint*tint,.634*max(0.,lid));
     fitted=mix(fitted,skin*vec3(.71,.623,.582),smoothstep(.08,.71,-lid));
     return mix(drawn,fitted,weight);
   }
  `
 }
}
window.parts.cars=function(k,templatesOnly=false){
 templatesOnly=templatesOnly===true
 // In Manhattan the parked Greene Street cars and the through lanes
 // share traffic bodies, suspension and collision responses. Fall back
 // to the standalone scene if the packed curb survey did not arrive.
 if(!templatesOnly&&k.height&&window.SohoTraffic&&k.world?.motion?.v){
   if(k.world.motion.v.surveyedGreene){k.traffic=[];return}
   k.legacyGreene=true
 }
 const T=k.T, group=templatesOnly?k.scene:k.district||k.scene
 const vehicles=[
  [ 3.15,-18,  1.4,4.86,1.88,1.65,'suv',   0x101317],
  [-3.16, -11.05, -1.2,4.77,1.81,1.47,'sedan', 0xc1c4c5],
  [ 3.11,-25, -2.6,4.32,1.75,1.47,'hatch', 0xedece6],
  [-3.12,-36,  1.3,4.95,1.91,1.79,'suv',   0x252a30],
  [ 3.21,-43,   .1,4.76,1.84,1.45,'sedan', 0x3e4c58],
  [-3.10,-53, -2.1,4.08,1.76,1.49,'hatch', 0x691913],
  [ 3.17,-57, -1.4,4.67,1.87,1.62,'wagon', 0xa3a39e],
  [ 3.07,-65,  1.1,4.90,1.93,1.81,'suv',   0x11151b],
  [-3.11,-82,   .2,4.66,1.86,1.69,'taxi',  0xffb000],
  [-3.14,-93, -1.2,4.97,1.89,1.49,'sedan', 0x181b21],
  [ 3.12,-114, 1.5,4.91,1.92,1.78,'suv',   0xf2f1ed],
  [-3.08,-108,-2.4,4.74,1.81,1.53,'sedan', 0x202d3b],
  [ 3.17,-130,-1.3,4.46,1.79,1.53,'wagon', 0x9d9e9f],
  [-3.15,-135,  .4,4.96,1.91,1.76,'suv',   0x1b1b1d]
 ]
 let decals={p:[],uv:[],idx:[]}
 // City traffic and Greene use the same nine base bodies, but different
 // materials, terrain and instance buffers. Reuse their immutable vertex
 // arrays in either load order. Each owner retains its own Three handles.
 const library=k.shared&&(k.shared.fleetForms??={shapes:[],users:0})
 if(library)library.users++
 const atlas=library?.atlas?.clone()??k.tex(768,2048,(c,w,h)=>{
   const strings=['LHN 5329','JJY 4108','KDT 8935','LVE 0203','HKX 7346','GJH 5045','KSW 2902','JRA 3085','8B36','KTN 3527','LKT 0744','KEN 8531','KCA 6031','KFS 8825','4F87','2T53']
   // The medallion is on the roof and quarters. Each one also has a
   // separate fictional yellow-cab registration, shared by both bumpers.
   const ids=[strings[8],strings[14],strings[15],'7K49','2W57','6T12','3H86','9R52','5M69']
   const registrations=['Y204836C','Y212487C','Y208253C','Y209749C','Y214257C','Y221612C','Y219386C','Y203952C','Y216569C']
   function taxiPlate(x,y,width,height,i){
     c.save();c.translate(x,y);c.scale(width/256,height/128)
     c.fillStyle='#eeeadd';c.fillRect(0,0,256,128)
     c.fillStyle='#1b304b';c.fillRect(0,105,256,23)
     c.font='bold 18px Arial';c.fillText('NEW YORK',128,21)
     c.font='bold 75px Arial';c.fillText(registrations[i],128,91,228)
     c.fillStyle='#eaaf42';c.fillRect(0,102,256,3)
     c.fillStyle='#f3f0df';c.font='bold 17px Arial';c.fillText('TAXI',128,122)
     c.fillStyle='#1a2f48'
     for(const side of [-1,1]){
       for(let t=0;t<8;t++)c.fillRect(126+side*(84+5*t),102,4,-4-10*Math.abs(Math.sin(3.84*t)))
       for(const z of [16,111]){c.beginPath();c.arc(128+side*77,z,4,0,Math.PI*2);c.fill()}
     }
     c.restore()
   }
   c.textAlign='center'
   for(let i=0;i<16;i++){
     if(i===8||i>=14){taxiPlate(0,128*i,256,128,i===8?0:i-13);continue}
     c.save();c.translate(0,128*i)
     const gold=i===2||i===5||i===12
     c.fillStyle=gold?'#f8af2e':'#ece9de';c.fillRect(0,0,256,128)
     c.fillStyle='#173352';c.fillRect(0,0,256,23)
     c.fillStyle=gold?'#f7c362':'#eee';c.font='bold 18px Arial';c.fillText('NEW YORK',128,19)
     c.fillStyle='#1b3249';c.font='bold 73px Arial';c.fillText(strings[i],128,93,229)
     c.font='bold 13px Arial';c.fillText(gold?'EMPIRE STATE':'E X C E L S I O R',128,115)
     for(const x of [48,208])for(const y of [15,110]){c.fillStyle='#08090b';c.beginPath();c.arc(x,y,4,0,Math.PI*2);c.fill()}
     c.restore()
   }
   c.save();c.fillStyle='#111719';c.font='900 88px Arial';c.textAlign='center'
   c.fillText('TAXI',384,96,220);c.fillRect(274,18,220,5);c.fillRect(274,107,220,5)
   c.restore();c.textAlign='center'
   c.fillStyle='#ede8ce';c.fillRect(256,128,256,96)
   c.fillStyle='#211b15';c.font='bold 72px Arial';c.fillText('8B36',384,201)
   for(let i=0;i<2;i++){
    c.fillStyle='#ede8ce';c.fillRect(256,1664+i*96,256,96)
    c.fillStyle='#211b15';c.fillText(strings[14+i],384,1737+i*96)
   }
   c.fillStyle='#181917';c.font='bold 20px Arial'
   // Metered and airport trip icons share the two-line rear door strip.
   for(const x of [280,405]){
    c.fillStyle='#101317';c.beginPath();c.arc(x,1911,21,0,Math.PI*2);c.fill()
    c.fillStyle='#ffc331'
    if(x===280){c.font='bold 29px Arial';c.fillText('$',x,1921)}
    else{
     // Airport decal in the same yellow as the fare symbol.
     c.save();c.translate(x,1911);c.rotate(.67)
     c.beginPath();c.moveTo(-2,-12);c.quadraticCurveTo(0,-19,2,-12)
     c.lineTo(2,-4);c.lineTo(14,3);c.lineTo(14,6);c.lineTo(2,3)
     c.lineTo(1.4,10);c.lineTo(6,13);c.lineTo(6,15);c.lineTo(0,14)
     c.lineTo(-6,15);c.lineTo(-6,13);c.lineTo(-1.4,10);c.lineTo(-2,3)
     c.lineTo(-14,6);c.lineTo(-14,3);c.lineTo(-2,-4);c.fill();c.restore()
    }
    c.fillStyle='#101317';c.font='bold 15px Arial';c.fillText(x===280?'METERED':'FLAT FARE',x+61,1908,72)
    c.fillText(x===280?'FARE':'JFK',x+61,1924,70)
   }
   c.font='15px Arial';c.fillText('METERED   •   FARE',384,1953,236)
   c.fillStyle='#118568';c.fillRect(256,1984,256,64)
   c.fillStyle='#ffffff';c.font='bold 38px Arial';c.fillText('e-HAIL',384,2028,188)
   const ad=c.createLinearGradient(256,256,501,349)
   ad.addColorStop(0,'#3c2c83');ad.addColorStop(.77,'#10458d');ad.addColorStop(1,'#131032')
   c.fillStyle=ad;c.fillRect(256,256,256,96)
   c.fillStyle='#f7b745';c.beginPath();c.arc(463,298,31,0,Math.PI*2);c.fill()
   for(let j=0;j<11;j++){const h=12+(j*29)%21;c.fillStyle='#172443';c.fillRect(427+7*j,352-h,7,h)}
   c.fillRect(467,300,6,44);c.fillRect(469,290,2,11)
   c.fillStyle='#fff8dd';c.font='bold italic 38px Georgia';c.fillText('New York',351,308,163)
   c.font='bold 13px Arial';c.fillText('SUMMER     •     LIVE',344,329,149)
   // The same address selects the medallion and its registration.
   // Keep the original full-size plate and roof cells for the SoHo cabs.
   for(let i=0;i<ids.length;i++){
    const x=514+i%3*84,y=384+36*Math.floor(i/3),id=ids[i]
    c.fillStyle='#181819';c.font='900 27px Arial';c.fillText(id,x+42,y+27,73)
    if(i<3)continue
    const px=512+128*((i-3)%2),py=492+60*Math.floor((i-3)/2),ry=672+32*Math.floor((i-3)/3)
    c.fillStyle='#e7e2c8';c.fillRect(x,ry,84,32)
    c.fillStyle='#171818';c.font='bold 24px Arial';c.fillText(id,x+42,ry+24,76)
    taxiPlate(px,py,128,60,i)
   }
   // Wide roof panels for performing-arts cabs. These unused strips
   // don't change the van graphics, state plates or texture dimensions.
   for(let i=0;i<2;i++){
    const x=i?512:256,y=i?744:352
    c.fillStyle=i?'#ffc937':'#d02838';c.fillRect(x,y,256,24)
    c.fillStyle=i?'#171c20':'#fff9e5';c.font='900 18px Arial'
    c.fillText(i?'LATE SHOW':'GALLERY',x+128,y+19,112)
    for(const dx of [-1,1])for(let n=0;n<3;n++)c.fillRect(x+128+dx*(72+18*n),y+4,8,16)
   }
   for(let i=0;i<2;i++){
    c.save();c.translate(512,i*128)
    const col=c.createLinearGradient(0,0,256,92)
    col.addColorStop(0,i?'#ba4512':'#042534');col.addColorStop(1,i?'#7b1123':'#065345')
    c.fillStyle=col;c.fillRect(0,0,256,100)
    if(i){
     c.fillStyle='#ffd267';c.font='bold 39px Georgia';c.fillText('Broadway',113,52,213)
     c.font='bold 18px Arial';c.fillText('AFTER   HOURS',110,80,199)
     c.fillStyle='#ffc93c'
     for(let j=0;j<12;j++)c.fillRect(233,j*9,3,4)
    }else{
     for(let j=0;j<9;j++){
      c.lineWidth=2;c.strokeStyle='#a6c2a489';c.beginPath();c.arc(238,68,j*7,0,Math.PI*2);c.stroke()
     }
     c.fillStyle='#fffde5';c.font='bold 44px Arial';c.fillText('UPTOWN',120,53,217)
     c.font='bold 17px Arial';c.fillText('J A Z Z   S E R I E S',114,78,230)
    }
    c.restore()
   }
   c.fillStyle='#cfd886';c.fillRect(512,800,228,164)
   c.fillStyle='#415b70';c.fillRect(514,802,113,160)
   for(let x of [570,683]){
    c.fillStyle='#fffade';c.font='bold 19px Arial';c.fillText('NEW YORK',x,834)
    c.font='bold 63px Arial';c.fillText(x<600?'26':'27',x,906)
    for(let i=0;i<25;i++)c.fillRect(x-46+3.5*i,915,1+i%3,23)
   }
   // Small SHL emblems in the gutters between the roof advertisement,
   // medallion and registration strips. The numbers are fictional.
   c.fillStyle='#171917';c.fillRect(530,270,218,70)
   c.fillStyle='#f5f6ef';c.font='900 54px Arial';c.fillText('TAXI',639,324,208)
   c.fillStyle='#eeeeec';c.fillRect(512,968,256,52)
   c.fillStyle='#173521';c.fillRect(514,970,252,19)
   c.fillStyle='#ffffff';c.font='bold 16px Arial';c.fillText('H A I L   Z O N E',640,985)
   c.fillStyle='#192118';c.font='bold 11px Arial'
   c.fillText('MANHATTAN  ABOVE  E 96  /  W 110',640,1001,244)
   c.fillText('NO  PICKUPS  AT  JFK  OR  LGA',640,1015,240)
   c.fillStyle='#ef9c15';c.fillRect(512,772,256,23)
   c.fillStyle='#271d12';c.font='bold 20px Arial';c.fillText('TAXI',640,791,237)
   // Use gutters between existing courier graphics for the cutaway.
   // Independent number strips are selected by the original plate ID.
   c.save();c.textAlign='center';c.fillStyle='#151511'
   for(const [y,str] of [[486,'SCHOOL BUS'],[616,'EAST SIDE  STUDENT  TRANSPORT'],[744,'EMERGENCY DOOR'],[874,'STOP WHEN RED LIGHTS FLASH']]){
    c.font='900 21px Arial';c.fillText(str,384,y+20,233)
   }
   c.font='900 19px Arial'
   for(let i=0;i<4;i++)c.fillText(['ES 781','ES 524','ES 342','ES 938'][i],288+i*64,1020,59)
   c.fillStyle='#fcf5e7';c.font='900 21px Arial';c.fillText('STOP',384,1150,138)
   // Stencilled fleet numbers for the panel vans, separate from the
   // school routes in the neighbouring strip. All the firms are fictional.
   c.fillStyle='#353b3c';c.font='bold 21px Arial'
   for(let i=0;i<4;i++)c.fillText(['C 34','076','V 11','512'][i],288+i*64,1274,54)
   c.restore()
   // The spare strip below the inspection stickers carries livery, regional
   // commuter and newer state plates. All registrations are illustrative.
   ;['T827194C','T736625C','T892061C','E92•MUR','S67•VZF','BF•82715','LZU 3167','KVN 2460'].forEach((id,i)=>{
    c.save();c.translate(512,1024+i*128)
    const jersey=i===3||i===4,ct=i===5
    const grad=c.createLinearGradient(0,0,0,128)
    grad.addColorStop(0,jersey?'#e2b344':ct?'#5d99c8':'#dddcd0')
    grad.addColorStop(.88,jersey?'#fff9d4':'#fcfbf7')
    c.fillStyle=grad;c.fillRect(0,0,256,128)
    c.fillStyle=jersey?'#241b12':'#172e53'
    c.textAlign='center';c.font=jersey?'italic bold 23px Georgia':'bold 19px Arial'
    c.fillText(jersey?'New Jersey':ct?'CONNECTICUT':'NEW YORK',128,22)
    c.font='bold 72px Arial';c.fillText(id,128,89,231)
    c.font='bold 13px Arial'
    c.fillText(i<3?'T & LC':jersey?'Garden State':ct?'Constitution State':'E X C E L S I O R',128,113)
    for(const x of [46,210])for(const y of [18,110]){c.beginPath();c.arc(x,y,4,0,Math.PI*2);c.fill()}
    c.restore()
   })
   // Cut vinyl on bare sheet metal. Keep some empty paint between the
   // lettering, the door seam and the body crease below the sign.
   function transfer(n){
     function type(text,x,y,width,font,ink,edge=0){
       c.font=font;c.fillStyle=ink
       if(edge){c.strokeStyle='#f2f0e2';c.lineWidth=edge;c.strokeText(text,x,y,width)}
       c.fillText(text,x,y,width)
     }
     c.lineJoin='round';c.lineCap='round'
     if(n===0){
       const blue='#293f58'
       // Blue and gold electrical stencil, broken by a lightning bolt.
       c.fillStyle=blue;c.fillRect(8,14,34,56)
       c.fillStyle='#e9af42';c.beginPath()
       for(const [x,y] of [[26,8],[12,47],[24,47],[18,78],[40,37],[28,37],[39,8]])c.lineTo(x,y)
       c.fill()
       type('BOWERY',146,44,192,'900 43px Arial',blue,2.7)
       type('E L E C T R I C A L',147,66,189,'bold 21px Arial',blue,2)
       type('POWER    /    LIGHTING    /    NEW YORK',130,88,225,'bold 11px Arial',blue,1.4)
     }else if(n===2){
       const red='#93423b',navy='#294560'
       c.strokeStyle=navy;c.lineWidth=5
       c.beginPath();c.moveTo(16,24);c.lineTo(16,65);c.quadraticCurveTo(16,70,23,70)
       c.lineTo(98,70);c.moveTo(158,70);c.lineTo(231,70);c.quadraticCurveTo(240,70,240,61);c.lineTo(240,24);c.stroke()
       for(const x of [16,240]){c.fillStyle=navy;c.fillRect(x-6,21,12,5)}
       type('Fifth Ave.',128,44,201,'bold italic 46px Georgia',red,3)
       type('PLUMBING  &  HEATING',128,62,195,'900 16px Arial',navy,2)
       type('EST. 1987',128,74,52,'bold 10px Arial',navy)
       type('SERVICE   •   INSTALLATIONS   •   NYC',128,89,201,'bold 11px Arial',red,1.5)
     }else if(n===6){
       // A florist's single cut rose with fine painted stems.
       c.strokeStyle='#466251';c.lineWidth=3;c.beginPath()
       c.moveTo(17,86);c.quadraticCurveTo(69,65,40,37);c.stroke()
       for(const [x,y,a] of [[36,57,.84],[59,61,-.7]]){
         c.fillStyle='#527662';c.beginPath();c.ellipse(x,y,12,5,a,0,Math.PI*2);c.fill()
       }
       for(let j=0;j<8;j++){
         c.beginPath();c.fillStyle=['#bd7b80','#a44354','#c96779'][j%3]
         c.ellipse(39+Math.cos(j*.89)*9,30+Math.sin(j*.89)*9,12,8,j*.8,0,Math.PI*2);c.fill()
       }
       type('Grand',152,49,166,'italic 53px Georgia','#355846',2.8)
       type('C I T Y   F L O R I S T S',151,70,170,'bold 15px Georgia','#355846',2)
       type('F L O W E R    D I S T R I C T',150,87,152,'bold 11px Arial','#894550',1.4)
     }else{
       type('DIRECT',127,49,183,'italic 900 48px Arial','#353536',2.6)
       c.fillStyle='#aa5139';c.fillRect(35,55,184,21)
       type('APPLIANCE   REPAIR',126,71,163,'bold 16px Arial','#f9f3e7')
       type('NEW YORK   •   SERVICE DEPT.',127,89,182,'bold 10px Arial','#4d4c4a',1.4)
     }
     // Sparse nicks in the film, small enough to merge at driving range.
     for(let j=0;j<94;j++)c.clearRect((j*117+n*27)%248+4,(j*83+j*j*7)%84+8,1+j%3,.78)
   }
   for(const [y,label,sub,col] of [[384],[514,'HUDSON','FINE   ART   TRANSPORT','#26534a'],[640],[770,'LIBERTY','MOVING   &   STORAGE','#171820'],[896,'ARGO','COURIER   SERVICE','#504633'],[1026,'ORCHARD','DAILY   PROVISIONS','#593321'],[1152],[1282,'ITALIA','FOOD   DISTRIBUTION','#9b423c'],[1408],[1538,'TIMBER','MILLWORK    COMPANY','#272624']]){
    c.save();c.translate(256,y)
     const n=Math.round((y-384)/128),city=n%2===0,speed=n===4
     if(!label){transfer(n);c.restore();continue}
    const accent=['#ffc044','#d2ac74','#6ba8c1','#f09a37','#e99343',
      '#dbab61','#d1be71','#97b476','#df6334','#d39e5a'][n]
    // Full-width graphics in the existing atlas. Different trade families
    // use a painted cityline, a produce seal, or a swept courier stripe.
    const grad=c.createLinearGradient(0,0,242,84)
    grad.addColorStop(0,col);grad.addColorStop(1,'#161c24')
    c.fillStyle=grad;c.fillRect(0,0,256,100)
    c.fillStyle=accent
    if(speed){
      for(let j=0;j<3;j++){
        c.beginPath();c.moveTo(2,81-j*19);c.lineTo(46,10-j*8)
        c.lineTo(56,10-j*8);c.lineTo(11,81-j*19);c.fill()
      }
    }else if(n===5||n===6||n===7){
      c.strokeStyle=accent;c.lineWidth=3
      c.beginPath();c.arc(41,42,32,0,2*Math.PI);c.stroke()
      c.beginPath();c.arc(41,48,15,0,2*Math.PI);c.fill()
      c.beginPath();c.ellipse(47,27,11,5,-.54,0,2*Math.PI);c.fill()
      c.fillStyle='#fff1c4';c.fillRect(39,24,3,15)
    }else{
      c.beginPath();c.arc(44,39,29,0,2*Math.PI);c.fill()
      c.fillStyle=col
      for(let j=0;j<8;j++){
        const h=11+(j*47+n*67)%27
        c.fillRect(9+j*8,70-h,7,h)
      }
      c.fillRect(38,24,10,45);c.fillRect(40,19,6,14);c.fillRect(42,12,2,15)
      for(let j=0;j<34;j++){
        c.fillStyle=j%3?'#ffffff58':'#0000004f';c.fillRect(11+j%8*8,65-Math.floor(j/8)*4,3,2)
      }
    }
    c.fillStyle='#fff9e9'
    c.font=speed?'italic bold 49px Arial':city?'900 46px Arial':'bold 44px Georgia'
    c.fillText(label,speed?150:162,47,speed?187:172)
    c.font='bold 16px Arial';c.fillText(sub,speed?149:162,68,speed?177:164)
    c.fillStyle=accent;c.fillRect(0,78,256,17)
    c.fillStyle='#151b20';c.font='bold 12px Arial';c.fillText(city?'MANHATTAN    •    QUEENS    •    BRONX':'BROOKLYN      /      NEW YORK CITY',128,91,230)
    c.restore()
   }
 },true)
 atlas.anisotropy=8
 function decal(a,b,c,d,x,y,w,h){
   const i=decals.p.length/3
   for(const p of [a,b,c,d])decals.p.push(...world(...p))
   x/=512;y=1-y/2048;w/=512;h/=2048
   decals.uv.push(x,y-h,x+w,y-h,x+w,y,x,y)
   decals.idx.push(i,i+1,i+2,i,i+2,i+3)
 }
 const {sin,cos,PI,min,max,abs}=Math,tau=2*PI
 const lerp=(a,b,u)=>a+(b-a)*u
 const mix=(a,b,u)=>a.map((v,i)=>lerp(v,b[i],u))
 const plus=(p,x,y,z)=>[p[0]+x,p[1]+y,p[2]+z]
 // Four small albedo studies for the near driver mesh. Coordinates in
 // this sheet are in the face's tangent plane, so the bridge, nostrils
 // and lids follow the cheek profile through the side windows.
 const portraits=library?.portraits?.clone()??k.tex(384,384,c=>{
  c.fillStyle='#ffffff';c.fillRect(0,0,384,384)
  for(let id=0;id<4;id++){
   c.save();c.translate(id%2*192,(id>>1)*192);c.scale(1.5,1.5)
   const spot=(x,y,w,h,color,soft=false,r=0)=>{
    c.save();c.translate(x,y);c.rotate(r);c.scale(w,h)
    if(soft){
     const g=c.createRadialGradient(0,0,0,0,0,1)
     g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');c.fillStyle=g
    }else c.fillStyle=color
    c.beginPath();c.arc(0,0,1,0,tau);c.fill();c.restore()
   }
   const stroke=(a,b,x,y,u,v,width,col)=>{
    c.lineWidth=width;c.strokeStyle=col;c.lineCap='round';c.beginPath()
    c.moveTo(a,b);c.quadraticCurveTo(x,y,u,v);c.stroke()
   }
   const beard=id===0||id===3
   spot(64,48,53,32,'#d7977728',true)
   for(const e of [-1,1]){
    spot(64+e*29,81,23,14,'#e0735861',true)
    spot(64+e*46,91,16,26,'#603a2359',true)
    if(beard)spot(64+e*34,96,23,34,'#231c1897',true,-e*.49)
    const x=64+e*(20+id%3),y=60+(e<0?.3:-.3)
    spot(x,y,20,12,'#60301a9b',true)
    spot(x,y+3,14,6,'#864d379a',true)
    spot(x,y,8.6,2.31,'#dcd0bf',false,-e*.058)
    spot(x+.13,y,3.14,3.05,id===1?'#647565':'#483431')
    spot(x+.12,y,1.96,2.35,'#130f0e')
    spot(x-.83,y-.87,.73,.59,'#fffcf3')
    stroke(x-8.8*e,y+.6,x,y-4.74,x+9.8*e,y-.63,1.72,'#4b2318')
    stroke(x-7*e,y+2,x,y+3.8,x+7*e,y+2,.82,'#935249c2')
    stroke(x-9*e,y-1,x,y-8,x+10*e,y-2,.91,'#7c503a92')
    stroke(x-11*e,y-8.7,x-.12,y-15+id*.8,x+12*e,y-8,3.43-id*.36,'#36211b')
    stroke(x+8*e,y-9,x+13*e,y-8,x+16*e,y-5,1.82,'#332015')
    spot(64+e*5,69,4.1,11,'#7436176c',true,e*-.17)
    spot(64+e*5.6,76,2.8,1.27,'#77392e',false,-e*.19)
    stroke(64+9*e,75,64+13*e,81,64+15*e,88,.95,'#b26a495a')
   }
   if(beard){
    spot(64,102,38,17,'#2c221eba',true)
    spot(64,85,26,7,'#33231bb6',true)
    let rng=61+id
    for(let j=0;j<353;j++){
      const t=(rng=Math.imul(rng,48271)>>>0)/4294967296,a=(rng=Math.imul(rng,48271)>>>0)/4294967296
      const x=t*74-37,y=86+a*22-.01*x*x
      if(Math.abs(x)>17||y>93)spot(64+x,y,.48,.88,'#26191d62')
    }
   }
   spot(64,77,8,2.1,'#7037219a',true)
   spot(64,89,16,4.1,'#bb5850d1',true)
   stroke(50,88-id*.38,64,90,78,88+id*.33,1.71,'#61251e')
   stroke(57,91,64,92,71,91,.88,'#ffb3a6')
   spot(64,95,11,2.5,'#5d332297',true)
   c.restore()
  }
 })
 portraits.anisotropy=2
 if(library){library.atlas??=atlas;library.portraits??=portraits}
 const matte=(rgb,rough=.71,metal=.03,shine=.002)=>{
  const c=new T.Color(rgb)
  return [c.r,c.g,c.b,rough,metal,shine]
 }
 const rubber=matte(0x211f1d,.84),voids=matte(0x0a0b0b,.87),black=matte(0x212326,.4,.13,.012)
 const trim=matte(0xbabfbf,.166,.728,.292),alloy=matte(0xb6b9b8,.32,.51,.166)
 const cut=matte(0xd8dbdc,.241,.54,.188),spinel=matte(0x383d41,.38,.48,.031)
 const brake=matte(0x5a5550,.5,.54,.037),ruby=matte(0xa0100b,.193,.21,.029)
 const beacon=matte(0xd88627,.244,.17,.051),ice=matte(0xc6d6d9,.16,.42,.25),daylight=matte(0xe3f1fb,.15,.22,.28)
 const indicator=matte(0xb17a38,.178,.27,.13)
 const pupil=matte(0x455665,.13,.57,.11),cloth=matte(0x343434,.86)
 const garnet=matte(0x650905,.138,.284,.083),projector=matte(0x294259,.089,.462,.347)
 const stopLens=matte(0x700b06,.158,.246,.065)
 const blade=matte(0x7e1011,.169,.24,.037),wing=matte(0x9a1010,.151,.23,.042)
 const intake=matte(0x141618,.342,.397,.021)
 const glass=matte(0x14272d,.136,.089,.385)
 const cabinClock=k.time||{value:0}
 // One exposure state for all the shells. x is sky darkness, y switches
 // on the projectors (also during rain), z is road wetness, w is direct sun.
 const climate={value:new T.Vector4(0,0,0,1)}
 const mcSun={value:new T.Vector3(-.395,1.18,.84).normalize()}
 function exposure(runtime){
   const sky=runtime.daylight,rain=runtime.weather?.rain??runtime.atmosphere?.rain??0
   const wet=runtime.weather?.wet??runtime.atmosphere?.wet??0
   const night=sky?.night??0,dark=1-(sky?.day??1)
   climate.value.set(max(night,dark),min(1,max(rain*1.8,night*1.6,dark*1.82)),wet,sky?.direct??1)
   if(sky?.sunDir)mcSun.value.copy(sky.sunDir)
 }
 const finish=()=>({p:[],uv:[],f:[],idx:[],axle:[]})
 let solid,windows,marks
 const name='SoHo fleet / '
 // Private and hired versions share their wheelbase and draw call.
 // The actual registration class controls the lightbox and door ink.
 const taxiPlate='(lamps.y==8.||lamps.y==14.||lamps.y==15.||lamps.y>23.5)'
 // A small range of roof heights and quarter-light rakes within each
 // wheelbase. Use the same deformation for dark glass, trim and decals.
 const packageShape=`
    if(lamps.y>23.5&&lamps.y<26.5)transformed.y-=max(0.,transformed.y-1.566)*.526;
    float rise=max(0.,transformed.y-.904)*lamps.z;
    transformed.z+=rise*.202*clamp(transformed.z+.512,-1.,1.);
    // On taller bodies, the dark appearance package has a more swept
    // backlight. The liftgate, side glazing, D-pillars and lamps move as one.
    transformed.z-=.187*max(0.,-lamps.z-.4)*smoothstep(.892,1.542,transformed.y)
       *smoothstep(.915,1.796,transformed.z);
    transformed.y+=rise*.085;
    transformed.x+=rise*.027*transformed.x;
    // Cab proportions come from four distinct templates. Keep passengers,
    // livery and the roof light attached to the body regardless of serial.
    if(lamps.x>=0.){
      float dive=(fract(lamps.x)-.12)*.1;
      float steer=lamps.w-floor(lamps.w+.5);
      transformed.y+=transformed.z*dive+transformed.x*steer*.037;
    }
 `
 // The district has its own calibrated reflection source. City traffic
 // uses the existing street atlas when available. The roof field
 // supplies silhouettes for uncovered and distant surfaces.
 const still=k.viewGlass?.still
 const live=templatesOnly&&!k.eco&&k.roofField?.tex&&still
 function glazing(clear){
  const m=new T.MeshStandardMaterial({
   name:name+(clear?'Tinted glass':'Coachwork'),color:0xffffff,roughness:1,metalness:.45,vertexColors:true,
   side:T.DoubleSide,transparent:clear,depthWrite:!clear,opacity:clear?.69:1
  })
  m.forceSinglePass=true
  const blocks=templatesOnly&&!k.eco&&k.roofField?.tex
  m.customProgramCacheKey=()=>'fleet-instance-v25-'+clear+'-'+templatesOnly+'-'+!!blocks
  m.onBeforeCompile=sh=>{
   const faces=!clear&&window.parts.vehicleFaces(T,sh)
   sh.uniforms.mcTime=cabinClock
   sh.uniforms.mcClimate=climate;sh.uniforms.mcSun=mcSun
   if(!clear)sh.uniforms.mcPortrait={value:portraits}
   sh.vertexShader=`
    ${faces?.vertex||''}
    uniform float mcTime;
    uniform vec4 mcClimate;
    attribute vec4 mcFinish;
    attribute vec2 axle;
    attribute vec4 coatSpin;
    attribute vec4 lamps;
    attribute vec4 mcTravel;
    varying vec3 mcSurface;
    varying vec3 mcPos;
    varying float mcLamp;
    varying vec3 mcWheel;
   `+sh.vertexShader.replace('#include <color_vertex>',`#include <color_vertex>
     float packageID=fract(lamps.y*.618034+lamps.z*.42);
     // Break the correspondence between a medallion, driver's features
     // and clothes. The same driver remains in the seat across LODs.
     float person=fract(packageID*5.391+lamps.z*1.613+lamps.y*.187);
     if(mcFinish.w>0.&&mcFinish.w<1.5){
       float dirt=(1.-mcFinish.w)*(.19+.72*packageID);
       // Keep the stronger warm yellow in hard midday light. Only
       // medallion plates use the saturated enamel under the clearcoat.
       bool medallion=lamps.y==8.||lamps.y==14.||lamps.y==15.||lamps.y>26.5;
       vec3 paint=coatSpin.rgb*(medallion?vec3(1.,.951,.16):vec3(.973));
       vColor.rgb=mix(paint,vec3(.131,.106,.082),dirt);
       if(lamps.z<-.45){
         float canopy=smoothstep(1.135,1.249,position.y);
         vColor.rgb=mix(vColor.rgb,vec3(.018,.021,.025),canopy);
       }
     }
     if(mcFinish.w>4.5)vColor.rgb*=mix(vec3(.013,.021,.028),vec3(1.),step(.326,packageID));
     else if(mcFinish.w>3.5)vColor.rgb*=mix(vec3(.235,.259,.28),vec3(1.),smoothstep(.05,.56,packageID));
     else if(mcFinish.w>2.5)vColor.rgb*=mix(vec3(.76,.84,.91),vec3(4.46,3.51,2.62),smoothstep(.54,.77,packageID));
     else if(mcFinish.w>1.5){
       if(mcFinish.w>2.33)vColor.rgb*=mix(vec3(.512,.448,.407),vec3(2.11,1.156,.403),person);
       else if(mcFinish.w>2.24){
        float textile=fract(lamps.y*.242+lamps.z);
        vColor.rgb*=mix(vec3(.234,.289,.337),textile>.59?vec3(2.36,1.97,1.49):
          textile>.292?vec3(1.03,.382,.264):vec3(.489,.901,1.063),smoothstep(.07,.69,fract(textile*2.19+.212)));
       }else if(mcFinish.w>1.95){
         float tone=mcFinish.w>2.03?fract(person+.411):person;
         vColor.rgb*=mix(vec3(.273,.216,.199),vec3(1.578,1.704,1.583),tone);
       }else if(mcFinish.w>1.85)vColor.rgb*=mix(vec3(.89,.76,.63),vec3(9.43,9.92,11.61),smoothstep(.738,.945,fract(person*3.113)));
     }
     // Vertical and horizontal SUV light guides share the same shell.
     // The unused guide is smoked trim, including on the distant mesh.
     bool guide=mcFinish.w< -9.5;
     bool litGuide=guide&&((mcFinish.w> -10.5)==(lamps.z>=0.));
     if(guide&&!litGuide)vColor.rgb=vec3(.014,.011,.013);
     mcWheel=mcFinish.w>0.&&mcFinish.w<1.5?vec3(position.xz,-5.):
       guide?vec3(position.xy,-4.):
       mcFinish.w< -8.5?vec3((position.yz-axle)/(axle.x+.145),2.187):
       mcFinish.w< -7.5?vec3(position.xy,-4.):mcFinish.w< -6.?vec3(position.xy,-1.):axle.x>0.&&mcFinish.x>.8?vec3((position.yz-axle)/(axle.x+.145),abs(position.x)):vec3(0.);
     ${faces?'vfPanel=vec4(0.);':''}
     if(mcFinish.z<0.){
       vec2 neck=vec2(axle.x+4.,axle.y);
       float blink=1.-smoothstep(.014,.067,abs(fract(mcTime*.2643+person+.181*neck.x)*3.78-1.4));
       vec2 uvFace=vec2((position.x-neck.x)*5.09,.0+mcFinish.y*4.12);
       uvFace.y-=.021*blink*(1.-smoothstep(.011,.027,abs(mcFinish.y-.009)));
       float style=floor(4.*fract(person*2.138+neck.x));
       vec2 cell=vec2(mod(style,2.),floor(style*.5));
       mcWheel=vec3((clamp(.5+uvFace,.015,.985)+cell)*.5,-2.-smoothstep(.014,.081,mcFinish.z+.3));
       ${faces?`
        float portrait=floor(16.*fract(person*2.138+neck.x+.364));
        vfPanel=vfFit(portrait,vec2(position.x-neck.x,mcFinish.y-.006),-2.-mcWheel.z,blink);`:''}
     }`)
    .replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
     mat2 roll=mat2(cos(coatSpin.w),-sin(coatSpin.w),sin(coatSpin.w),cos(coatSpin.w));
     mat2 steering=mat2(1.);
     if(axle.x>0.){
       objectNormal.yz=roll*objectNormal.yz;
       if(axle.y<0.){
         float angle=lamps.w-floor(lamps.w+.5);
         steering=mat2(cos(angle),sin(angle),-sin(angle),cos(angle));
         objectNormal.xz=steering*objectNormal.xz;
       }
     }`)
    .replace('#include <begin_vertex>',`#include <begin_vertex>
     if(axle.x>0.){
       transformed.yz=axle+roll*(transformed.yz-axle);
       if(axle.y<0.){
         vec2 hub=vec2(sign(position.x)*(.618+.94*axle.x),axle.y);
         transformed.xz=hub+steering*(transformed.xz-hub);
       }
       vec2 load=axle.y<0.?mcTravel.xy:mcTravel.zw;
       transformed.y+=position.x<0.?load.x:load.y;
       // A loaded tire compresses at the road instead of vanishing into it.
       float patchHeight=transformed.y+.145-(position.x<0.?load.x:load.y);
       // At the coarsest LOD a nine-sided tire can be 23.6 mm high
       // between samples as it rolls. Pin the lowest samples to the road.
       float seat=mcFinish.x>.8?.024:.006;
       transformed.y-=min(seat,max(0.,patchHeight))*(1.-smoothstep(.025,.074,patchHeight));
     }
     if(axle.x<-.7&&axle.x>-2.&&lamps.x>=0.){
       float lock=(lamps.w-floor(lamps.w+.5));
       float theta=(-1.84*lock+.014*sin(mcTime*1.81+lamps.y))*mcFinish.y;
       vec2 hub=vec2(axle.x+1.,axle.y);
       transformed.xy=hub+mat2(cos(theta),sin(theta),-sin(theta),cos(theta))*(transformed.xy-hub);
       transformed.z+=(transformed.y-position.y)*.345;
     }
     if(mcFinish.w>1.5&&mcFinish.w<2.5){
       bool passenger=(mcFinish.w>2.33||(mcFinish.w>2.03&&mcFinish.w<2.2)||(mcFinish.w>1.93&&mcFinish.w<1.95)||abs(mcFinish.w-1.87)<.002);
       float phase=mcTime*(.555+.196*person)+lamps.y*4.9+5.71*person+(passenger?2.1:0.);
       if(axle.x< -2.){
         vec2 neck=vec2(axle.x+4.,axle.y);
         float angle=.063*sin(phase)+(.13+.272*step(.5,lamps.x))*pow(max(0.,sin(phase*1.54)),6.)*cos(phase*.471);
         angle-=.68*(lamps.w-floor(lamps.w+.5));
         if(passenger)angle+=.29*sin(phase*.84)-.237;
         if(mcFinish.w>1.875&&mcFinish.w<1.946){
           float crown=fract(person*7.32);
           float height=smoothstep(.01,.122,mcFinish.y);
           transformed.y+=crown*.021*height;
           transformed.x+=(crown-.5)*height*.031;
           transformed.y-=step(.74,person)*smoothstep(-.056,-.002,transformed.z-neck.y)*.028*(1.-smoothstep(.0,.099,mcFinish.y));
         }
         transformed.x=neck.x+(transformed.x-neck.x)*(.94+.14*fract(person*17.7));
         mat2 turn=mat2(cos(angle),-sin(angle),sin(angle),cos(angle));
         transformed.xz=neck+turn*(transformed.xz-neck);
         // The stock shader has already transformed the normal by this
         // point, so rotate its view-space direction around the same neck.
         vec3 up=normalize((viewMatrix*instanceMatrix[1]).xyz);
         vec3 bent=cross(up,vNormal);
         vNormal+=bent*turn[1].x+cross(up,bent)*(1.-turn[0].x);
         float nod=.039*sin(phase*1.52)+.42*(fract(lamps.x)-.12)+(passenger?.14+.081*sin(phase):0.);
         float dz=transformed.z-neck.y;
         transformed.z+=(.094+mcFinish.y)*nod;
         transformed.y-=dz*nod;
         transformed.y+=.003*sin(phase*2.3)+.018*(fract(person*2.148)-.5);
       }
       if(lamps.x<0.||(passenger&&lamps.z>0.)||(mcFinish.w<1.8&&person>.284))transformed=vec3(0.);
     }
     if(axle.x==0.&&axle.y>.75){
       // The same contractor keeps their equipment across both ranges.
       // Couriers and florists have a clear roof. Electricians can have
       // both items, and a plumber always carries a capped pipe tube.
       float trade=mod(lamps.y,5.);
       bool ladder=trade<.5?lamps.z>-.143:trade<1.5?lamps.z>.058:trade>3.5&&lamps.z>-.109;
       bool conduit=trade==1.||trade==0.&&lamps.z>.027;
       if(axle.y==1.?!(ladder||conduit):axle.y==3.?!conduit:!ladder)transformed=vec3(0.);
       if(axle.y==4.&&trade==1.)vColor.rgb*=vec3(.42,1.26,1.7);
     }
     if(axle.x==0.&&axle.y<-.75&&!${taxiPlate})transformed=vec3(0.);
     // The same fleet key selects a cargo family, a loading side and
     // the open floor reserved for a hand truck or the worker carrying
     // a carton. Lateral offsets preserve the original surface normals.
     if(abs(axle.x+.47)<.001){
      float job=mod(lamps.y,5.),piece=abs(axle.y);
      bool produce=job>1.5&&job<3.5;
      if(mod(lamps.y+1.,5.)<2.5)transformed.x+=sign(axle.y)*.838;
      if(piece<1.5)vColor.rgb=produce?(job<2.5?vec3(.025,.101,.058):vec3(.018,.053,.135)):
        vColor.rgb*(.71+.58*packageID);
      if((lamps.x< -2.5&&axle.y>0.)||(produce&&piece==2.)||(!produce&&piece==4.))transformed=vec3(0.);
     }
     if(axle.x<=0.){${packageShape}}
     mcSurface=mcFinish.xyz;
     ${templatesOnly&&!clear?`
     // Hold paint colour in the shaded side panels. The clearcoat at
     // grazing angles still picks up the full street and skyline.
     if(lamps.x== -1.&&!${taxiPlate}){
       if(mcFinish.w>0.&&mcFinish.w<1.5){
         float base=dot(coatSpin.rgb,vec3(.28,.64,.08));
         float light=smoothstep(.023,.31,base);
         mcSurface.z*=.462+.49*light;
         vColor.rgb*=1.126-.113*light;
       }
       // Powder-coated forks and satin lips under the same wheel mesh.
       // Leave the lug, dark brake voids and rubber sidewall alone.
       if(axle.x>0.&&mcFinish.x<.50&&mcFinish.w!=5.){
          float machined=smoothstep(.232,.348,packageID);
          vColor.rgb*=mix(vec3(.191,.203,.217),vec3(1.),machined);
          mcSurface.z*=.372+.628*machined;
       }
     }
     `:''}
     if(axle.x<-.7)mcSurface.y=.03;
     if(mcFinish.z<0.)mcSurface.z=.002;
     ${clear?`mcSurface.z+=smoothstep(.19,.94,packageID)*(.051+.072*step(.6,mcFinish.z));`:``}
     // Integrate a short rise and decay for the turn repeaters. The
     // mirror, headlamp and rear lens use exactly the same lamp clock.
     // The traffic clock owns the flash phase so the near emitter and
     // distant glint switch together, including parked delivery vehicles.
     float turnSide=floor(lamps.w+.5);
     mcLamp=${clear?'max(0.,-mcFinish.w-3.)':`
       guide?(litGuide&&lamps.x>=0.?mix(.027+.13*mcClimate.y,.679,step(.5,lamps.x)):0.):
       mcFinish.w< -8.5?0.:
       mcFinish.w< -7.5?(lamps.x>.5?.318:lamps.x>=0.?.006+.047*mcClimate.y:0.):
       mcFinish.w< -6.?0.:
       mcFinish.w< -4.5?(turnSide>1.5||position.x*turnSide>0.?-3.:
         lamps.x>=0.&&position.z< -1.4&&mcClimate.y>.001?-2.-.027*mcClimate.y:0.):
       lamps.x<0.?0.:
       mcFinish.w< -2.5?(position.z<0.?-1.926*mcClimate.y:0.):
       mcFinish.w< -1.5?-.83-.39*packageID-.45*mcClimate.y:
       mcFinish.w<0.?mix(.024+.108*mcClimate.y,1.,step(.5,lamps.x)):0.`};
     mcPos=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
     // The district atlas is measured from street level, even in the Heights.
     mcPos.y-=instanceMatrix[3].y;`)
   sh.fragmentShader=(faces?.fragment||'')+'uniform sampler2D mcPortrait;varying vec3 mcSurface;varying vec3 mcPos;varying float mcLamp;varying vec3 mcWheel;\n'+sh.fragmentShader
    .replace('#include <roughnessmap_fragment>','float roughnessFactor=mcSurface.x;')
    .replace('#include <metalnessmap_fragment>',clear?'float metalnessFactor=.086;':'float metalnessFactor=mcSurface.y;')
    .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
     vec3 mcView=normalize(vViewPosition);
     vec3 ray=normalize(reflect(-mcView,normal)*mat3(viewMatrix));
     float glint=pow(1.-clamp(abs(dot(mcView,normal)),0.,1.),4.);
     vec3 env=gaReflectDistrict(mcPos,ray,mcSurface.x*2.4${blocks?',cameraPosition-vViewPosition*mat3(viewMatrix)':''});
     float horizon=smoothstep(-.31,.007,ray.y);
     // Return the darker street beneath the window belt and a sliver of
     // reflected curb. Avoid a uniform, pale blue lower half on black cars.
     vec3 road=mix(vec3(.031,.034,.041),vec3(.108,.112,.117),smoothstep(-.81,-.18,ray.y));
     road+=.036*(1.-smoothstep(.01,.047+fwidth(ray.y),abs(ray.y+.225)));
     road*=mix(vec3(1.),vec3(.064,.087,.141),mcClimate.x);
     env=mix(road,env,horizon);
     ${clear?`
       // Attenuate the view through the opposite window as well as the
       // near one. A back-facing pane transmits light into the cabin but
       // cannot also mirror the street outside into the passenger's seat.
       float farPane=gl_FrontFacing?0.:1.;
       float privacy=smoothstep(.499,.69,mcSurface.z);
       diffuseColor.a=mix(mcSurface.z-.073*(1.-privacy)+.038*privacy,.946,glint);
       // Silk-screened edge frit and laminated shade strip. Horizontal
       // glazing UV in the unused metallic field keeps the instance layout.
       float edge=min(min(mcSurface.y,1.-mcSurface.y),min(mcLamp,1.-mcLamp)*.58);
       float px=min(.084,.006+fwidth(edge)*.42);
       float frit=1.-smoothstep(.016-px,.016+px,edge);
       float sunStrip=smoothstep(.748,.976,mcLamp);
       float dash=1.-smoothstep(.02,.269,mcLamp);
       float film=smoothstep(.128,.671,mcLamp)*(1.-sunStrip);
       float edgeLight=(1.-smoothstep(.021,.049+px,edge))*(1.-frit);
       diffuseColor.rgb*=mix(vec3(.89,.94,.96),vec3(.62,.574,.647),privacy)*(1.-sunStrip*.68);
       diffuseColor.a=mix(diffuseColor.a,.936,sunStrip*.76+dash*.271);
       diffuseColor.a=mix(diffuseColor.a,.956,frit)*(1.-.32*farPane);
       diffuseColor.rgb*=1.-.76*frit;
       float transmission=1.-smoothstep(.39,.69,mcSurface.z);
       // A restrained dashboard reflection at the foot of the windshield,
       // plus the green edge of laminated glass inside the dark frit.
       totalEmissiveRadiance+=((edgeLight*vec3(.018,.039,.035)+dash*vec3(.013,.016,.019))*transmission+
           env*vec3(.199,.229,.241)*(.71-.039*transmission+.362*film+1.93*glint)*(.99-.29*privacy))*(1.-farPane)*(1.-.77*frit);`:`
       float clearLobe=1.-smoothstep(.17,.53,mcSurface.x);
       float varnish=smoothstep(.016,.06,mcSurface.z)*(1.-smoothstep(.073,.122,mcSurface.z));
       vec3 pearl=mix(vec3(1.),normalize(diffuseColor.rgb+vec3(.012))*1.68,.144*varnish);
       float facing=smoothstep(-.68,.41,ray.y);
       diffuseColor.rgb*=1.-varnish*((1.-facing)*.29+.46*glint);
       float darkCoat=1.-smoothstep(.038,.235,dot(diffuseColor.rgb,vec3(.28,.64,.08)));
       bool paint=mcWheel.z< -4.5;
       if(paint){
         float rocker=1.-smoothstep(.047,.369,mcPos.y);
         // Retain contact darkening in the rolled rocker and the lower
         // valance. The very low patch is a duller, salt-dusted finish.
         diffuseColor.rgb*=1.-.414*rocker;
         roughnessFactor+=.083*rocker;
         float highlight=smoothstep(.011,.335,ray.y)*(1.-smoothstep(.335,.618,ray.y));
         vec3 metallic=mix(vec3(1.),pearl,.63);
         // In deep shade a yellow cab still picks up some scattered
         // street light. Keep the top roll and frame shadows visible.
         float yellow=smoothstep(.31,.54,diffuseColor.r-diffuseColor.b)*smoothstep(.184,.35,diffuseColor.g);
         totalEmissiveRadiance+=diffuseColor.rgb*yellow*(.011+.013*mcClimate.x)*(1.-.81*rocker);
         totalEmissiveRadiance+=env*metallic*(1.-.56*rocker)*
             (mcSurface.z*(.833+.301*facing+.221*darkCoat+.327*highlight)+.451*glint);
       }else totalEmissiveRadiance+=env*pearl*(mcSurface.z*(.917+.481*facing+.389*darkCoat*varnish)+(.56+.33*varnish)*glint*clearLobe);
       totalEmissiveRadiance+=mcLamp< -2.?vec3(4.18,.779,.006)*(-mcLamp-2.):
         max(0.,mcLamp)*vec3(3.89,.049,.009)+max(0.,-mcLamp)*mix(vec3(1.92,2.21,2.45),vec3(2.61,2.47,2.19),mcClimate.y);
       if(!paint&&mcWheel.z< -3.5){
         // Moulded reflector cells fill in the space between the bright
         // perimeter LEDs. Suppress the fine pattern below pixel scale.
         vec2 cells=mcWheel.xy*vec2(36.,73.);
         float coverage=1.-smoothstep(.264,1.09,length(fwidth(cells)));
         float prism=cos(6.2832*cells.x)*cos(6.2832*cells.y);
         float rib=1.+coverage*.41*prism;
         diffuseColor.rgb*=rib;
         totalEmissiveRadiance.r*=.816*rib;
       }else if(!paint&&mcWheel.z< -1.5){
         vec3 tint=texture2D(mcPortrait,mcWheel.xy).rgb;
         vec3 drawn=diffuseColor.rgb*mix(vec3(1.),tint,-2.-mcWheel.z);
         diffuseColor.rgb=${faces?'vfShade(diffuseColor.rgb,drawn)':'drawn'};
         totalEmissiveRadiance+=diffuseColor.rgb*.13+vec3(.011,.006,.004);
       }else if(!paint&&mcWheel.z<-.5){
        vec2 weave=vec2(mcWheel.x+mcWheel.y,mcWheel.x-mcWheel.y)*28.;
        float fade=1.-smoothstep(.31,.97,length(fwidth(weave)));
        vec2 cell=abs(fract(weave)-.5);
        float bar=smoothstep(.36,.48,max(cell.x,cell.y));
        diffuseColor.rgb*=mix(1.,.24+2.62*bar,fade);
        totalEmissiveRadiance+=vec3(.024)*bar*fade;
       }else if(mcWheel.z>2.){
        // The medium mesh retains the rolling, bright-cut hub/spokes
        // inside the existing nine-sided disc with no added triangles.
        float r=length(mcWheel.xy);
        float wave=cos(5.*atan(mcWheel.x,mcWheel.y)+r*.77);
        float shape=max(1.-smoothstep(.086,.155,r),smoothstep(.339,.711,wave));
        shape=mix(shape,.394,smoothstep(.064,.15,fwidth(r)));
        diffuseColor.rgb*=.33+2.65*shape;
        totalEmissiveRadiance+=vec3(.128,.132,.136)*shape;
       }else if(mcWheel.z>.1){
        float radius=length(mcWheel.xy),fade=1.-smoothstep(.012,.059,fwidth(radius));
        float ribs=smoothstep(.52,.97,cos(radius*141.));
        float phase=atan(mcWheel.x,mcWheel.y);
        float block=smoothstep(.31,.98,sin(phase*67.+mcWheel.z*88.));
        float grooves=smoothstep(.38,.94,sin(mcWheel.z*161.));
        float tread=smoothstep(.92,.992,radius);
        float sidewall=smoothstep(.679,.753,radius)*(1.-smoothstep(.878,.926,radius));
        float raised=smoothstep(.19,.43,cos(phase*4.))*smoothstep(-.35,.65,sin(phase*114.))*(1.-smoothstep(.87,1.4,fwidth(phase)*62.));
        diffuseColor.rgb*=1.+fade*(sidewall*(.21+.33*raised-.22*ribs)-tread*(.26*block+.45*grooves));
       }`}
    `)
   // Follow the reflected ray through the shared Manhattan roof field.
   // Resolve silhouette against sky in angular space. Facade details are
   // reconstructed below, without a second render of the actual street.
   if(blocks){
    sh.uniforms.mcRoofs={value:blocks}
    sh.uniforms.mcBlockGrid={value:k.roofField.grid}
   }
   if(templatesOnly)sh.fragmentShader=`
    ${blocks?'uniform sampler2D mcRoofs;uniform vec4 mcBlockGrid;':''}
    vec3 gaReflectDistrict(vec3 p,vec3 d,float bias${blocks?',vec3 site':''}){
      vec2 unit=d.xz/max(.024,length(d.xz));
      vec2 dir=abs(d.x)>abs(d.z)?vec2(.064,1.):vec2(1.,-.064);
      float t=11.7/max(.09,max(abs(d.x),abs(d.z)));
      float depth=t,crest=25.,visibility=1.;
      ${blocks?`
      vec2 origin=(p.xz-mcBlockGrid.xy)*mcBlockGrid.zw;
      vec2 path=unit*mcBlockGrid.zw;
      float slope=d.y/max(.024,length(d.xz));
      // Survey samples are altitudes. The pattern and aperture heights
      // below use the road as their origin, just like the Greene atlas.
      // Align them on elevated avenues before testing the skyline.
      float grade=site.y-p.y;
      float coverage=0.,heightSum=0.,distanceSum=0.;
      // Use the highest-resolution roof field to preserve open space
      // at intersections. The first sample inside a building overshoots
      // its frontage, so place each rise partway back to the last tap.
      const float spans[5]=float[5](8.4,15.65,24.35,36.,51.7);
      float last=2.,wallTop=0.,back=.68;
      for(int j=0;j<5;j++){
       float s=spans[j];
       float h=textureLod(mcRoofs,origin+path*s,0.).r;
       float altitude=600.*h*h;
       h=max(0.,altitude-grade);
       float reach=s-back*(s-last)*smoothstep(1.,12.,h-wallTop);
       // A partially occupied texel may decode below grade. Its edge
       // still identifies the front of the next full-height wall.
       last=s;wallTop=h;back=min(1.,.68+.08*altitude);
       // Filter the crossing in metres. The packed height rises faster
       // at an elevated roof edge, so widen the penumbra there.
       float margin=.114*reach+.16*min(altitude,2.*reach);
       float layer=(1.-coverage)*smoothstep(2.,6.,h)*smoothstep(-margin,margin,h-p.y-slope*reach);
       coverage+=layer;
       heightSum+=h*layer;
       distanceSum+=reach*layer;
      }
      visibility=coverage;
      crest=mix(crest,heightSum/max(.001,coverage),coverage);
      depth=mix(t,distanceSum/max(.001,coverage)/max(.024,length(d.xz)),.73*coverage);
      `:''}
      t=depth;
      vec3 q=p+t*d;
      float x=dot(dir,q.xz);
      float section=floor(x/17.);
      float key=fract(section*.381966+.12);
      float h=17.+key*18.;
      float tower=smoothstep(32.,81.,crest);
      vec2 uv=vec2(x*(.408+.113*tower),q.y*.284);
      vec2 px=max(vec2(.008),fwidth(uv)*.64+vec2(.021*bias));
      vec2 repeat=abs(fract(uv)-.5);
      vec2 size=vec2(.26,.309)+vec2(.123,.073)*tower;
      vec2 aperture=smoothstep(size-px,size+px,repeat);
      float window=(1.-aperture.x)*(1.-aperture.y);
      window=mix(window,.39,smoothstep(.25,.82,max(px.x,px.y)));
      vec3 stone=mix(vec3(.166,.083,.047),vec3(.536,.484,.42),key);
      stone=mix(stone,vec3(.321,.366,.43),.82*tower);
      float lit=fract(dot(floor(uv),vec2(.34415,.68325)));
      vec3 panes=mix(vec3(.022,.042,.059),vec3(.14,.202,.24),tower)*(.44+.8*lit);
      panes+=vec3(.234,.176,.109)*smoothstep(.91,.99,lit);
      float band=1.-smoothstep(.03,.13+px.y,abs(fract(uv.y)-.096));
      vec3 wall=mix(stone,panes,window)*(1.-.39*band);
      float sill=smoothstep(.379,.469,repeat.y);
      wall*=mix(.46+.15*key+.49*sill,1.,smoothstep(3.2,4.,q.y));
      wall=mix(wall,vec3(.159,.159,.166),smoothstep(.23,.93,max(px.x,px.y))*.83);
      vec3 sky=mix(vec3(.974,1.18,1.39),vec3(.196,.413,.893),smoothstep(.13,.94,d.y));
      float hot=max(0.,dot(d,mcSun));
      sky+=vec3(1.,.868,.69)*(.31*pow(hot,8.)+1.52*pow(hot,171.))*mcClimate.w;
      sky*=mix(vec3(1.),vec3(.013,.021,.042),mcClimate.x);
      vec3 sodium=mix(vec3(.38,.205,.069),vec3(.169,.205,.247),tower*lit);
      wall*=mix(vec3(1.),vec3(.036,.047,.069),mcClimate.x);
      wall+=sodium*mcClimate.x*window*smoothstep(.73,.91,lit)*(1.-.61*band);
      #ifdef NY_SKY_AVAILABLE
        if(visibility<.991&&d.y>.011&&bias<.97)sky=nySky(d,sky,1.54+bias*1.13);
      #endif
      vec3 env=mix(sky,wall,${blocks?'visibility':'1.-smoothstep(h-.89,h+.83,q.y)'});
      #ifdef CITY_VIEW_GLASS
        // Recover the real opposite facade on nearby clearcoat and
        // windows only. The ray is world-space; the local sill height
        // used by the livery is not the altitude of this street.
        float range=length(site-cameraPosition);
        if(viewStrength>.0&&range<35.&&bias<1.04&&d.y>-.18&&d.y<.838&&visibility>.04){
          vec2 gx=vec2(.998032,-.062706),gz=vec2(.062706,.998032);
          vec2 ax=abs(dot(gx,d.xz))>abs(dot(gz,d.xz))?gx:gz;
          if(dot(d.xz,ax)<0.)ax=-ax;
          vec3 opposite=vec3(ax.x,0.,ax.y);
          vec3 real=viewReflect(site,opposite,d,depth,env);
          float amount=(1.-smoothstep(13.,35.,range))*(1.-smoothstep(.513,1.04,bias));
          amount*=smoothstep(-.18,.018,d.y)*(1.-smoothstep(.69,.838,d.y));
          env=mix(env,real,amount*smoothstep(.04,.616,visibility));
        }
      #endif
      return env;
    }
   `+sh.fragmentShader
   else if(k.probes?.install)k.probes.install(sh)
   else sh.fragmentShader='vec3 gaReflectDistrict(vec3 p,vec3 d,float b){return mix(vec3(.115,.122,.143),vec3(.64,.81,1.),smoothstep(.04,.69,d.y));}\n'+sh.fragmentShader
   if(blocks)k.skyProbe?.(sh)
   if(live)k.viewGlass.bind(sh)
   sh.fragmentShader='uniform vec4 mcClimate;uniform vec3 mcSun;\n'+sh.fragmentShader
  }
  return m
 }
 let coat,pivot=null,head=null,passenger=false,privacyGlass=.674
 const world=(x,y,z)=>[-y,z-.145,-x]
 function grid(mat,n,k,fn,flip=false,closed=false){
  // Closed rings share the first vertex and its normal across the seam.
  const stride=closed?k:k+1
  const mesh=mat===glass?windows:solid,base=mesh.p.length/3
  // Privacy film follows the whole pane, including the top of a
  // swept B-pillar. Varying it per vertex leaves a diagonal stain.
  const tint=mat===glass&&(low?.779:fn(.5,.5)[0]<-.225?privacyGlass:mat[5])
  for(let i=0;i<=n;i++)for(let j=0;j<stride;j++){
   const [x,y,z,light=1]=fn(i/n,j/k)
   mesh.p.push(...world(x,y,z))
   const anchor=pivot||head
   mesh.axle.push(anchor?anchor[0]:0,anchor?anchor[1]:0)
   // A film of pale dust clings under the sills. Retain the cleaner
   // shoulder and the darker privacy tint behind the central pillars.
   const dust=mat===coat?min(.25,max(0,.44-z)*(.51+.088*sin(x*17)+.039*sin(y*91))):0
   mesh.uv.push(lerp(mat[0],.123,dust)*light,lerp(mat[1],.098,dust)*light,lerp(mat[2],.068,dust)*light)
   const occupant=mat===skin||mat===hair||mat===jacket||mat===belt||mat===face||mat===collar
   mesh.f.push(mat[3]+dust,mat===glass?(n<k?j/k:i/n):head?.length===3?(head[0]>-2?max(0,min(1,(x-head[2]+.246)*4.7)):z-head[2]):mat[4],mat===glass?tint:mat===face?-.3+head[1]+x:mat[5],
     mat===glass?-3-(n<k?i/n:j/k):mat===wing?-11:mat===blade?-10:low&&mat===brake&&pivot?-9:mat===stopLens?-8:mat===intake?-7:mat===coat?1-dust:mat===ruby?-1:mat===daylight?-2:mat===projector?-3:mat===indicator?-5:mat===shades?1.7:occupant?(mat===jacket||mat===collar?2.3:mat===hair?1.88:mat===belt?1.81:2)+(passenger?.06:0):mat===cloth?3:mat===trim?5:mat===alloy&&pivot?4:0)
   if(i===n||j===k)continue
   const a=base+i*stride+j,b=a+stride,next=j===stride-1?1-stride:1
   if(flip)mesh.idx.push(a,b+next,b,a,a+next,b+next)
   else mesh.idx.push(a,b,b+next,a,b+next,a+next)
  }
 }
 function quad(mat,a,b,c,d){
  grid(mat,1,1,(u,v)=>v?(u?c:d):(u?b:a))
 }
 function box(mat,x,y,z,w,d,h,tilt=0){
  const p=(u,v,t)=>[x+u*w/2+t*tilt,y+v*d/2,z+t*h/2]
  for(let e of [-1,1]){
   quad(mat,p(e,-1,-1),p(e,1,-1),p(e,1,1),p(e,-1,1))
   quad(mat,p(-1,e,-1),p(1,e,-1),p(1,e,1),p(-1,e,1))
   quad(mat,p(-1,-1,e),p(1,-1,e),p(1,1,e),p(-1,1,e))
  }
 }
 // A closed-section bead with a locally transported frame. No duplicate
 // meshes for the rain rails, window seals, badge rings or wheel lips.
 function bead(mat,n,point,r,k=3){
  let v=new T.Vector3()
  n=Math.max(1,Math.round(n*(low?.415:deep?.55:.736)))
  const rings=[]
  for(let i=0;i<=n;i++){
   const t=i/n,p=point(t),a=point(max(0,t-.001)),b=point(min(1,t+.001))
   const d=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize()
   if(i===0)abs(d.z)<.86?v.set(0,0,1):v.set(1,0,0)
   v.addScaledVector(d,-d.dot(v)).normalize()
   const w=new T.Vector3().crossVectors(d,v)
   const ring=[]
   for(let j=0;j<k;j++){
    const u=r*cos(tau*j/k),h=r*sin(tau*j/k)
    ring.push(plus(p,v.x*u+w.x*h,v.y*u+w.y*h,v.z*u+w.z*h))
   }
   rings.push(ring)
  }
  grid(mat,n,k,(u,v)=>rings[Math.round(u*n)][Math.round(v*k)],false,true)
 }
 const strut=(mat,a,b,r)=>bead(mat,1,t=>mix(a,b,t),r)
 function ellipsoid(mat,x,y,z,a,b,c,n=8){
  grid(mat,4,Math.min(Math.max(a,b,c)<.053?4:6,n),(v,u)=>{
   const angle=PI*(v-.5)*.989
   return [x+a*cos(u*tau)*cos(angle),y+b*sin(u*tau)*cos(angle),z+c*sin(angle)]
  },true,true)
 }
 function contact(x,y,w,d,power,cast=0){
  const base=marks.p.length/3
  // A four-corner plane cuts through the pavement along its diagonal on
  // twisted grades. Split wide near patches across the two wheel tracks.
  const n=low||w<.6?1:w>1.65?4:2,m=low||d<.5?1:2
  for(let u=0;u<=n;u++)for(let v=0;v<=m;v++){
   const i=2*u/n-1,j=2*v/m-1
   const p=world(x+i*w,y+j*d,.011)
   marks.p.push(...p)
   marks.uv.push(i,j,power,cast)
   if(u<n&&v<m){
    const a=base+u*(m+1)+v,b=a+m+1
    marks.idx.push(a,b,a+1,b,b+1,a+1)
   }
  }
 }
 // Occupants share the coachwork pass. The unused axle field on the
 // head stores the neck pivot for the subtle glances in the shader.
 const jacket=matte(0x526579,.81),skin=matte(0xb47b5b,.68),hair=matte(0x231c19,.82),belt=matte(0x17181a,.81)
 const face=matte(0xb47b5b,.69),collar=matte(0x879398,.83)
 const shades=matte(0x161a20,.163,.34,.096)
 function headrest(x,y,z){
   const n=deep?6:7
   const shell=[[-.103,.01],[-.092,.93],[.031,1],[.084,.84],[.096,.01]]
   grid(cloth,4,n,(u,v)=>{
    const [h,a]=shell[Math.round(u*4)]
    const t=tau*v+PI/n,c=cos(t),s=sin(t)
    return [x-.025*h+a*.084*c*(1+.61*s*s),y+a*.141*s*(1+.65*c*c),z+h,.66+.36*u]
   },true,true)
 }
 // The steering shader rotates X/Y in world space and then carries depth
 // with height. Keep the rim circular in that plane so the hands and
 // spokes still meet its surface at full lock on every vehicle.
 function steering(x,y,z,r){
   const thick=r>.18?.023:.021
   grid(spinel,deep?12:18,deep?4:5,(u,v)=>{
     const a=tau*u,b=tau*v-.22,rad=r+thick*cos(b),h=rad*sin(a)
     return [x-.345*h+thick*sin(b),y+rad*cos(a),z+h,.76+.27*cos(b)+.16*sin(b)]
   },false,true)
   head=[-1-y,z-.145,-.2]
   for(const t of [-1,1]){
     const a=[x+.007,y+t*.044,z-.007],b=[x+.004,y+t*r,z-.012]
     bead(black,1,u=>mix(a,b,u),.023,5)
     if(!deep)strut(brake,plus(a,.017,0,.013),plus(b,.017,-.019*t,.013),.007)
   }
   strut(black,[x+.345*r,y,z-r],[x,y,z],.019)
   ellipsoid(black,x+.008,y,z,.042,.076,.063)
   head=null
 }
 function driver(x,y,z,hub,height,r=.168,rider=false,van=false){
  passenger=rider
  const compact=deep||rider
  // Seatbelt crosses the shoulder, chest and lap. It is a ribbon
  // following the torso, with the upper anchor behind the seat.
  const side=rider?-1:1
  const torso=[[-.505,.131,.153,0],[-.329,.143,.18,.021],[-.235,.13,.206,.002],[-.189,.104,.195,-.007],[-.149,.069,.081,0],[-.152,.049,.047,.006]]
  grid(jacket,5,8,(u,v)=>{
   const [h,d,w,a]=torso[Math.round(u*5)]
   return [x+a+d*cos(v*tau),y+w*sin(v*tau),z+h,.61+.39*u]
  },true,true)
  grid(skin,1,7,(u,v)=>[x+.012*u+.06*cos(tau*v),y+.055*sin(tau*v),z-.175+.104*u,.44+.24*u],true,true)
  for(const t of [-1,1]){
   quad(collar,[x+.117,y,z-.214],[x+.103,y+.052*t,z-.19],[x+.038,y+.076*t,z-.148],[x+.065,y+.019*t,z-.165])
  }
  const web=[[-.236,.153,-.217],[-.224,.182,-.16],[-.144,.184,-.141],[-.058,.162,-.154],[.026,.141,-.153],[.081,.13,-.18],[.116,.101,-.214],[.15,.058,-.272],[.162,.003,-.322],[.147,-.072,-.39],[.121,-.139,-.47]]
  grid(belt,web.length-1,1,(u,v)=>{
   const [a,b,h]=web[Math.round(u*(web.length-1))]
   return [x+a,y+side*(b+(v-.5)*.034),z+h-(v-.5)*.028]
  })
  head=[-4-y,-x,z]
  const profile=[
   [-.118,.04,.022,.032,0,.47],[-.104,.041,.057,.051,0,.73],
   [-.074,.024,.079,.069,.001,.93],[-.056,.018,.086,.074,.005,.96],
   [-.041,.013,.087,.078,.005,.91],[-.031,.01,.091,.082,.011,.79],
   [-.023,.009,.093,.083,.021,.93],[-.013,.008,.096,.084,.019,.97],
   [.006,.004,.095,.083,.014,.95],[.026,.001,.101,.084,.006,.96],
   [.062,-.006,.099,.081,0,.86],[.101,-.013,.081,.064,0,.69],[.122,-.013,.016,.012,0,.66]]
  const angles=compact?[-PI,-2.12,-1.47,-.849,-.467,-.14,0,.14,.467,.849,1.47,2.12]:
    [-PI,-2.28,-1.61,-1.17,-.884,-.648,-.449,-.239,-.12,0,.12,.239,.449,.648,.884,1.17,1.61,2.28]
  grid(face,profile.length-1,angles.length,(u,v)=>{
   const [h,c,d,w,n,l]=profile[Math.round(u*(profile.length-1))]
   const a=angles[Math.round(v*angles.length)],front=cos(a),t=abs(a)
   const lid=h===.006&&t>.2&&t<.7
   return [x+c+d*front+n*max(0,1-t/.203)-(lid?.004:0),y+w*sin(a),z+h,l*(.843+.157*front)*(lid?.91:1)]
  },true,true)
  // Short layered hair with a high forehead, stepped temples and a
  // compact nape. The cap never extends beyond the front seat headrest.
  const n=compact?12:16
  grid(hair,4,n,(u,v)=>{
   const a=v*tau,f=cos(a),ridge=.003*sin(3*a)+.002*sin(7*a+u*6.)
   const bottom=f<0?.012+.085*f:.012+.052*min(1,f*1.34)**1.59+ridge-.036*max(0,1-abs(f-.214)*5.68)
   const h=u===0?bottom:u===.25?max(bottom+.012,.034):u===.5?.085:u===.75?.118:.14
   const r=u===1?0:Math.sqrt(max(0,1-((max(h,0)-.024)/.124)**2))
   const taper=u===0?.921-.157*max(0,-f):1
   return [x-.009+.118*f*r*taper,y+.097*sin(a)*r*taper,z+h+ridge*u*(1.-u)*2,.67+.42*u+ridge*29]
  },true,true)
  if(rider){
   ellipsoid(hair,x-.076,y,z-.044,.051,.068,.087)
   ellipsoid(hair,x-.114,y,z+.06,.038,.049,.047)
  }else strut(shades,[x+.112,y-.018,z+.009],[x+.112,y+.018,z+.009],.0037)
  for(const t of [-1,1]){
   ellipsoid(skin,x-.003,y+.085*t,z-.011,.017,.011,.03,4)
   if(!rider){
    grid(shades,1,8,(u,v)=>[x+.12-.008*u-.009*t*sin(v*tau)*u,y+t*.039+.034*sin(tau*v)*u,z+.006+.021*cos(tau*v)*u],false,true)
    strut(shades,[x+.105,y+.069*t,z+.014],[x-.007,y+.094*t,z+.009],.004)
   }
  }
  head=null
  for(const t of [-1,1]){
   const arm=[x+.006,y+.163*t,z-.219],elbow=[x+(rider?.091:van?.173:.099),y+.184*t,z-(rider?.38:van?.433:.424)]
   if(rider){bead(jacket,1,u=>mix(arm,elbow,u),.063,7);continue}
   // Radius, tangent and depth in the same raked frame as the rim.
   // Sit just below ten and two so the upper arc shows between the hands.
   const grip=(a,b,d)=>{
     const h=.425*(r+a)+.9052*b
     return [hub-.345*h+d,y+t*(.9052*(r+a)-.425*b),height+h]
   }
   const wrist=grip(.001,-.03,-.079)
   const sleeve=[plus(arm,-.013,-.045*t,.024),arm,plus(elbow,-.011,0,.029),elbow,plus(elbow,.062,0,-.008),wrist]
   // Ease twist into the forearm. Leave the hand and cuff rigidly
   // attached to the rim through each turn.
   head=[-1-y,height-.145,hub-.072]
   grid(jacket,5,7,(u,v)=>{
    const p=sleeve[Math.round(u*5)],r=.069-.033*u*u-(u===0?.023:0),bend=max(0,1-max(0,u-.2)*1.94)*1.28
    return plus(p,r*sin(tau*v)*sin(bend),r*cos(tau*v),r*sin(tau*v)*cos(bend))
   },false,true)
   head[2]=hub-.11
   grid(collar,2,6,(u,v)=>{
     const d=u===1?.024:.037
     return plus(wrist,u*.018,d*cos(tau*v),.005*u+d*sin(tau*v))
   },true,true)
   const palm=[[.001,-.03,-.08,.024,.024],[.003,-.017,-.054,.025,.033],
     [.005,-.005,-.038,.026,.036],[.006,0,-.027,.023,.032],[.006,.002,-.024,.007,.012]]
   grid(skin,4,6,(u,v)=>{
     const [a,b,d,w,h]=palm[Math.round(u*4)]
     return grip(a+w*cos(tau*v),b+h*sin(tau*v),d)
   },t>0,true)
   // The knuckles pass outside the leather. Fingers return in front of
   // it and the thumb hooks in from the opposite side.
   const pad=r>.18?.032:.03
   if(!compact){
     for(let j=0;j<4;j++)bead(skin,4,u=>{
       const a=-1.1+u*2.88
       return grip(pad*cos(a),.026-j*.0175-.003*u,pad*sin(a))
     },.0097,3)
     bead(skin,3,u=>grip(-.016-.016*sin(2.02*u),.006+.017*u,-.041+.05*u),.0125,5)
   }else{
     grid(skin,3,4,(u,v)=>{
       const a=-1.1+u*2.88,d=pad+.011*cos(tau*v)
       return grip(d*cos(a),.035*sin(tau*v),d*sin(a))
     },t>0,true)
   }
   head=null
  }
  passenger=false
  if(!rider)steering(hub,y,height,r)
 }
 // A truck in a checked loading bay. The rolling door nests behind the
 // header and all goods stay on the deck, clear of the walking pavement.
 function cargoBay(L,W,center,run,top,tall){
  const rear=-L,lip=tall+.049
  const stone=matte(0xbab5a9,.79),ply=matte(0x625441,.91),strap=matte(0xc58532,.75)
  const silver=matte(0xa9b1b3,.39,.32,.048),worn=matte(0x4c4741,.77),paint=matte(0x973c2d,.65)
  const cartons=[0x8a623f,0xaa8359,0x806143,0xae8a63,0x715338,0x9f784e].map(n=>matte(n,.91))
  const kraft=matte(0xbd9158,.69),paper=matte(0xdedacb,.82)
  // Deep contact shade at the headboard, battens and rub strips at the
  // edges of the open aperture. The side skin carries the same fleet marks.
  box(coat,center+run*.5-.028,0,(top+tall)*.5,.056,W*2-.003,top-tall-.013)
  box(voids,center+run*.5-.067,0,(top+tall)*.5,.018,W*1.82,top-tall-.147)
  box(worn,center,0,tall+.026,run-.008,W*2-.154,.046)
  box(voids,center,0,top-.044,run-.027,W*2-.154,.023)
  box(silver,rear-.017,0,lip-.022,.048,W*2-.096,.051)
  box(alloy,rear+.041,0,top-.158,.092,W*2-.05,.218)
  box(intake,rear+.027,0,top-.296,.108,W*2-.16,.048)
  box(silver,rear+.036,0,top-.378,.094,W*2-.172,.119)
  for(const s of [1,-1]){
   box(coat,center,(W-.033)*s,(top+tall)*.5,run,.066,top-tall-.008)
   box(silver,rear-.015,(W-.049)*s,(top+tall)*.5,.08,.089,top-tall-.065)
   box(black,rear+.069,(W-.099)*s,(top+tall)*.5,.114,.044,top-tall-.092)
   if(low)continue
   box(ply,center,(W-.082)*s,1.76,run-.174,.019,1.35)
   for(const z of [1.23,1.473,2.04,2.498,2.803]){
    box(z===2.04?silver:worn,center,(W-.113)*s,z,run-.2,.043,.083)
    if(z===2.04)for(let j=0;j<17;j++)box(intake,rear+.213+j*.268,(W-.14)*s,z,.072,.011,.03)
   }
   for(let j=0;j<5;j++)box(stone,rear+.405+j*.859,(W-.096)*s,2.69,.039,.009,1.04)
   for(const z of [1.21,1.75,2.316,2.85])box(alloy,rear-.059,s*(W-.059),z,.02,.036,.038)
   box(trim,rear-.035,s*.752,top-.365,.03,.062,.069)
  }
  if(!low){
   for(let j=0;j<10;j++)box(ply,center,-.812+j*.178,lip+.002,run-.143,.014,.005)
   for(let j=0;j<4;j++)box(intake,rear+.001,0,top-.075-j*.051,.016,W*2-.19,.01)
   for(let j=0;j<9;j++)box(black,rear+.214+j*.493,0,top-.061,.042,W*2-.215,.058)
  }
  function stack(a,y,d,w,heights,seed){
   let z=lip+(a===.953?.017:.006)
   const side=y>0?1:-1
   for(let j=0;j<heights.length;j++){
    const h=heights[j],u=w*(1-j*.044),x=rear+a+j*.019
    const c=cartons[(seed*3+j*5)%cartons.length]
    head=a<1.6?[-.47,side]:null
    box(c,x,y,z+h*.5,d,u,h-.006)
    if(!low&&a<2.4){
     // Kraft tape, a shipping label and charcoal barcode. Use quads on
     // the folded faces only, retaining a single vehicle material.
     const edge=x-d*.5-.002
     const tag=(material,v,t,width,height,depth=.001)=>{
      quad(material,[edge-depth,v-width*.5,t-height*.5],[edge-depth,v+width*.5,t-height*.5],
        [edge-depth,v+width*.5,t+height*.5],[edge-depth,v-width*.5,t+height*.5])
     }
     if(a<1.6)head=[-.47,2*side]
     tag(kraft,y,z+h*.5,.043,h-.007)
     if(j===heights.length-1)box(kraft,x,y,z+h,d,.043,.004)
     if(a<1.6)head=[-.47,3*side]
     tag(paper,y+u*.224,z+h*.61,.135,.073)
     for(let n=0;n<8;n++)tag(n===5?inkTag:worn,y+u*.224-.048+n*.013,z+h*.589,n%3?.005:.009,.028,.003)
     tag(worn,y+u*.224,z+h*.61+.017,.087,.008,.003)
     tag(worn,y-u*.25,z+h*.217,.078,.021)
     tag(worn,y,z+.018,u*.964,.026)
     if(a<1.6){
      head=[-.47,4*side]
      tag(intake,y,z+h*.827,u*.285,.028,.005)
      for(let k=0;k<8;k++)tag(intake,y+u*(k/9-.39),z+h*.36,.024,h*.233,.004)
      box(worn,edge+.004,y,z+h-.024,.032,u-.014,.036)
      box(worn,edge+.006,y,z+.039,.031,u-.014,.014)
     }
    }
    z+=h
   }
   head=null
  }
  const inkTag=matte(0x232527,.86)
  for(const s of [-1,1]){
   stack(2.913,s*.441,.851,.781,s>0?[.33,.427,.36,.471]:[.431,.473,.367,.391],s+3)
   stack(1.957,s*.412,.843,.706,s>0?[.3,.388,.412]:[.351,.446,.369,.225],s+6)
  }
  stack(.972,-.468,.69,.561,[.391,.334,.397],2)
  stack(.349,-.435,.507,.677,[.315,.255],7)
  // An upright steel hand truck carries the next pair of cartons.
  const y=.406
  stack(.953,y,.55,.487,[.374,.332],5)
  head=[-.47,5]
  for(const side of [-1,1]){
   const b=y+.183*side
   box(silver,rear+.514,b,lip+.672,.037,.043,1.216,.038)
   box(paint,rear+.573,b,lip+1.29,.072,.053,.141)
   box(worn,rear+.426,b,lip+.084,.111,.071,.084)
   if(low)continue
   strut(silver,[rear+.405,b,lip+.137],[rear+.59,b,lip+.338],.024)
   const tire=(t,a,r)=>[rear+.386+.117*r*cos(t),b+side*(.022+.071*a),lip+.12+.117*r*sin(t)]
   grid(rubber,1,12,(v,u)=>tire(tau*u,v,1),false,true)
   for(const a of [0,1]){
    grid(rubber,1,12,(v,u)=>tire(tau*u,a,.483+.519*v),false,true)
    grid(paint,1,12,(v,u)=>tire(tau*u,a,.023+.452*v),false,true)
   }
  }
  box(alloy,rear+.782,y,lip+.008,.615,.46,.014)
  box(black,rear+.388,y,lip+.127,.024,.527,.035)
  for(let n=0;n<5;n++)box(silver,rear+.478+n*.019,y,lip+.32+n*.216,.036,.391,.049)
  box(paint,rear+.584,y,lip+1.341,.057,.412,.051)
  box(strap,rear+.475,y,lip+.753,.033,.398,.037)
  head=null
 }
 // Cab and cargo sweeps meet at a common door shut line. The vent sill
 // follows each wheel arch, leaving an actual opening for the suspension.
 // Compact Type A cutaway. The cab remains on the same frame as the
 // commercial range but the rear axle, arch and deck move forward.
 // The curved roof extends over the windscreen and carries the headers.
 function cutaway(L,W,H,rear,back,crest,tire){
   const tail=-L+.062,center=(tail+rear)*.5,span=rear-tail,side=W-.022
   const sill=1.431,brow=2.289,rail=H-.254,roof=H-.036
   const door=rear-.82,wheel=.487
   const cushion=matte(0x212d36,.938),well=matte(0x201d15,.602),busYellow=matte(0xe4a22d,.36,.109)
   const border=matte(0xeaeae0,.26,.245),rub=matte(0x18191a,.426,.121)
   const printed=(surface,row,number=false)=>{
    decal(surface(-1,-1),surface(1,-1),surface(1,1),surface(-1,1),number?1282:770,row,number?60:252,23)
   }
   const circle=(x,y,z,r,mat,radial=1,sides=10)=>{
    // Closed annulus without a pole of repeated vertices.
    grid(mat,1,low?6:sides,(v,u)=>{
     const d=(.003+(r-.003)*v),a=u*tau
     return [x+radial*.008*(1-v),y+cos(a)*d,z+sin(a)*d]
    },true,true)
   }
   const octagon=(x,y,z,r,mat)=>{
    grid(mat,1,8,(v,u)=>{
     const d=.002+(r-.002)*v,a=u*tau+PI*.125
     return [x+d*cos(a),y,z+d*sin(a)]
    },false,true)
   }
   box(well,center,0,.727,span,side*1.877,.294)
   box(cushion,center,0,.891,span,side*1.91,.089)
   box(coat,center,0,(brow+rail)*.5,span,2*side,rail-brow)
   box(well,center,0,brow-.011,span-.12,side*1.914,.032)
   // An arched, painted crown with rolled cant rails on each side.
   const top=t=>roof-.018*t*t-(roof-rail-.018)*t**12
   const cap=(u,t)=>[lerp(tail-.024,crest,u),t*side,top(t)+.037*sin(PI*u)*(1-t*t)]
   grid(coat,low?2:5,low?10:22,(u,v)=>cap(u,2*v-1))
   for(const d of [-1,1]){
    const x=d>0?crest:tail-.024
    grid(coat,low?8:18,2,(u,v)=>{
      const t=2*u-1
      return [x,t*side,lerp(rail-.026,top(t),v)]
    })
    const level=rail-.011
    box(rub,x+d*.026,0,level,.083,2*side-.012,.281)
    box(coat,x+d*.071,0,level,.032,1.09,.246)
    printed((u,v)=>[x+d*.095,d*u*.535,level+.112*v],486)
    for(const s of [-1,1])for(let i=0;i<2;i++){
      const y=s*(.662+i*.226)
      if(!low)circle(x+d*.073,y,level,.108,voids,d)
      circle(x+d*.081,y,level,.09,i?garnet:beacon,d)
      if(!low){
        circle(x+d*.089,y,level,.067,i?garnet:beacon,d)
        box(i?garnet:ice,x+d*.1,y,level+.027,.008,.079,.01)
      }
    }
    if(!low)for(const y of [-.923,-.117,0,.117,.923]){
     const z=top(y/side)-.054
     box(black,x+d*.008,y,z,.069,.084,.06)
     box(d===1?beacon:garnet,x+d*.043,y,z,.039,.061,.039)
    }
   }
   box(coat,(rear+crest)*.5,0,(rail+2.341)*.5,crest-rear,side*1.98,rail-2.341)
   if(!low){
    for(let j=0;j<5;j++){
     const x=tail+.526+j*.927
     grid(busYellow,1,18,(u,v)=>plus(cap((x+u*.029-tail+.024)/(crest-tail+.024),v*2-1),0,0,.007))
    }
    box(black,center-.508,0,H+.017,.621,.673,.036)
    box(alloy,center-.508,0,H+.054,.568,.612,.071)
    for(const x of [tail+.61,center+.294])box(black,x,0,H+.027,.153,.229,.058)
   }
   // Real holes through to the far row of split windows. Dark vinyl
   // seat backs are visible through the glazing up close.
   for(const s of [-1,1]){
    const end=s<0?door:rear,run=end-tail,x=(end+tail)*.5,off=s*side
    const jamb=(a,z,w,h,mat=coat,d=.067,u=0)=>box(mat,a,s*(side+u),z,w,d,h)
    const bottom=.367,deck=tire+wheel
    jamb(x,(sill+deck)*.5,run,sill-deck)
    for(const [a,b] of [[tail,back-wheel],[back+wheel,end]]){
      const m=(a+b)*.5
      jamb(m,(deck+bottom)*.5,b-a,deck-bottom)
      jamb(m,.409,b-a,.066,rub,.06,.021)
      if(!low)jamb(m,.472,b-a,.026,busYellow,.051,.018)
    }
    const p=(u,r,d=0)=>[back-r*cos(PI*u),s*(side+d),tire+r*sin(PI*u)]
    grid(coat,low?7:14,1,(u,v)=>{
      const a=p(u,wheel-.003,.031)
      a[2]=lerp(a[2],deck+.031,v)
      return a
    })
    grid(rub,low?7:16,2,(u,v)=>p(u,wheel-.026+.044*v,.046+.011*sin(PI*v)))
    grid(voids,low?7:14,1,(u,v)=>p(u,wheel-.026,.047-.212*v))
    for(const h of [.937,1.32,1.391,brow+.018])jamb(x,h,run,.051,rub,.072,.023)
    if(!low){
     for(const h of [.969,1.354,brow+.051])jamb(x,h,run,.012,brake,.057,.022)
     for(const u of [tail+.103,end-.095]){
       jamb(u,1.191,.067,.538,coat,.078,.046)
       jamb(u,1.204,.073,.051,u===tail+.103?garnet:beacon,.034,.094)
     }
     const badge=(u,v)=>[x-s*1.16*u,s*(side+.041),1.139+.079*v]
     printed(badge,616)
     printed((u,v)=>[tail+.41-s*.209*u,s*(side+.041),.757+.056*v],1000,true)
     box(rub,back-.548,s*(W-.216),.331,.047,.386,.483)
    }
    const count=s<0?5:6,span=run-.246,post=.049
    jamb(tail+.061,(brow+sill)*.5,.122,brow-sill)
    jamb(end-.061,(brow+sill)*.5,.122,brow-sill)
    for(let i=0;i<count;i++){
     const w=span/count,x=tail+.123+(i+.5)*w
     jamb(x-w*.5,(brow+sill)*.5,post,brow-sill,rub,.063,.012)
     if(i+1===count)jamb(x+w*.5,(brow+sill)*.5,post,brow-sill,rub,.063,.012)
     if(low){
      jamb(x,(sill+brow)*.5,w-post,brow-sill,pupil,.031)
      continue
     }
     for(const h of [sill+.027,brow-.027])jamb(x,h,w,.053,rub,.052,.009)
     jamb(x,1.951,w,.039,rub,.047,.015)
     jamb(x,1.973,w-.049,.011,alloy,.016,.041)
     for(const [a,b] of [[sill+.031,1.951],[1.951,brow-.031]]){
      grid(glass,2,2,(u,v)=>[x+(u-.5)*(w-post+.004),s*(side+.006),lerp(a,b,v)],s>0)
     }
     jamb(x,1.911,.176,.035,black,.074,.005)
     if(i===count-1||i===1)jamb(x,2.19,.077,.033,garnet,.055,.014)
     if(i>0){
      const seat=x-.17,lat=.56*s
      box(cushion,seat,lat,1.562,.118,.705,.662,-.038)
      box(cushion,seat+.219,lat,1.291,.465,.696,.116)
      box(cushion,seat-.038,lat,1.91,.126,.623,.103)
      box(rub,seat,lat,1.131,.07,.066,.464)
     }
    }
    if(!low){
     const mirror=[L-.254,s*(W+.089),1.442]
     for(const a of [L-.418,L-.864])strut(rub,[a,s*.893,1.03],mirror,.018)
     ellipsoid(rub,...mirror,.049,.159,.133)
     ellipsoid(pupil,...plus(mirror,-.041,0,.004),.031,.141,.112)
     box(busYellow,L-1.369,s*(W+.125),1.552,.139,.201,.038)
    }
   }
   // Split curb door with a recessed stairwell and rails.
   box(rub,door+.404,-side+.115,.387,.811,.327,.112)
   box(black,door+.413,-side+.287,.631,.797,.272,.36)
   for(let j=0;j<2;j++){
    const x=door+.205+j*.41
    for(const sidePost of [-1,1])box(rub,x+sidePost*.192,-side,1.364,.037,.082,1.944)
    for(const z of [.474,1.214,2.283])box(rub,x,-side,z,.402,.116,.102)
    for(const [a,b] of [[.516,1.17],[1.251,2.241]]){
     if(low)box(pupil,x,-side,(a+b)*.5,.38,.023,b-a)
     else grid(glass,2,1,(u,v)=>[x+.37*(u-.5),-side+.011,lerp(a,b,v)])
    }
    if(!low)strut(trim,[x-.091,-side+.117,1.037],[x-.091,-side+.117,1.833],.018)
   }
   if(!low){
    // Folded left stop paddle. The motor and lamps are dark in transit.
    const x=rear-.728,y=side+.077,z=1.318
    box(rub,x+.257,y,z,.179,.145,.362)
    octagon(x,y+.044,z,.27,border);octagon(x,y+.052,z,.243,garnet)
    printed((u,v)=>[x-.321*u,y+.057,z+.073*v],1130)
    for(const h of [-.155,.155])ellipsoid(garnet,x,y+.066,z+h,.045,.022,.039)
    box(black,L+.087,0,.635,.058,.728,.085)
    box(busYellow,L+.119,0,.638,.012,.701,.063)
   }
   // Rear emergency door, three glass bays and paired lamps.
   const X=tail-.017
   box(coat,X,0,.915,.067,2*side,1.013)
   box(rub,X-.051,0,.392,.207,2*side+.067,.187)
   for(const s of [-1,1]){
    for(const y of [s*.428,s*(side-.036)])box(coat,X,y,1.83,.067,.083,.935)
    box(alloy,X-.031,s*.43,1.353,.052,.025,1.757)
    if(!low){
     for(const z of [.795,1.23,2.123])box(rub,X-.071,s*.426,z,.034,.112,.063)
     for(const [z,lens] of [[.776,ruby],[1.049,indicator],[1.282,ice]]){
      circle(X-.059,s*.792,z,.122,rub,-1)
      circle(X-.072,s*.792,z,.096,lens,-1)
     }
     box(black,X-.076,s*.332,1.276,.056,.118,.044)
    }else box(ruby,X-.066,s*.772,.84,.068,.143,.158)
   }
   for(const [a,b] of [[-.988,-.464],[-.408,.408],[.464,.988]]){
     const y=(a+b)*.5
     for(const z of [1.429,2.233])box(rub,X-.022,y,z,.082,b-a,.044)
     if(low)box(pupil,X-.006,y,1.833,.038,b-a,.816)
     else grid(glass,2,2,(u,v)=>[X-.014,lerp(a,b,u),1.418+v*.815],true)
   }
   if(!low){
    box(coat,X-.037,0,2.277,.061,.882,.1)
    printed((u,v)=>[X-.075,-.394*u,2.274+.035*v],744)
    printed((u,v)=>[X-.046,-.399*u,1.014+.078*v],874)
    printed((u,v)=>[X-.046,-.221*u,.832+.056*v],1000,true)
   }
 }
 function commercial(L,W,H,van,loading=false,school=false){
   const rear=L-2.42,nose=L-.932,edge=L-.271,tail=van?-L+.155:rear
   const tire=.391,front=L-.88,back=-L+(school?2.11:1.18),deck=van?H:2.48
   const base=1.229,header=2.122,mid=deck-.124
   const trimCoat=matte(0xd4d3cb,.36,.24,.058),trimDark=matte(0x34373a,.58,.1,.006)
   const wall=(x,z)=>{
    let a=max(0,z-base)/(mid-base),r=max(0,(x-nose)/(edge-nose))
    return W-(van?.023:.062)-.08*a*a-.055*r*r+.012*sin((z-.45)*3.61)-.025*max(0,(.564-z)*4)**2
   }
   const side=(s,x,z,d=0)=>[x,s*(wall(x,z)+d),z]
   const hoodZ=x=>base-.186*max(0,(x-nose)/(edge-nose))**1.71
   const rim=(t,z,d=0)=>[L-.271*(.276*t*t+.724*t**8)+d-(1-t*t)*(.45*max(0,z-.787)+.42*max(0,.37-z)),t*wall(edge,z),z]
   const scuttle=t=>[nose+.101*(1-t*t),t*wall(nose,base),base+.038*(1-t*t)]
   const roofX=L-1.517
   const wind=(a,t)=>{
    const p=mix(scuttle(t),[roofX+.064*(1-t*t),t*wall(roofX,header),header+.048*(1-t*t)],a)
    return plus(p,.04*sin(a*PI),t*(wall(p[0],p[2])-wall(nose,base)*(1-a)-wall(roofX,header)*a),.012*sin(PI*a)*(1-t*t))
   }
   const q=(s,u,v)=>{
    const a=wind(v,s),x=lerp(rear,a[0],u)
    return [x,s*wall(x,a[2]),a[2]]
   }
   const cap=(v,t)=>{
    const p=wind(1,t)
    return [lerp(p[0],roofX-.227,v)+.05*sin(PI*v),t*wall(roofX,lerp(header,mid,v)),lerp(p[2],mid+.024*(1-t*t),v)+.026*sin(PI*v)]
   }
   const hood=(u,t)=>{
    const p=mix(scuttle(t),rim(t,hoodZ(edge)+.026*(1-t*t)),u)
    p[1]=t*wall(lerp(nose,edge,u),hoodZ(lerp(nose,edge,u)))
    p[2]+=hoodZ(lerp(nose,edge,u))-lerp(base,hoodZ(edge),u)+.021*sin(PI*u)*Math.exp(-((abs(t)-.761)**2)*56)
    return p
   }
   const seg=low?8:18
   // Coarse and fine shells share the same leading edges.
   grid(coat,seg,low?3:8,(u,v)=>rim(2*u-1,lerp(.249,hoodZ(edge)+.026*(1-(2*u-1)**2),v)))
   grid(coat,low?2:6,seg,(u,v)=>hood(u,2*v-1))
   grid(glass,low?2:5,seg,(u,v)=>wind(u,2*v-1),true)
   grid(coat,low?2:5,seg,(u,v)=>cap(u,2*v-1))
   const top=(x,t)=>[x,t*wall(x,mid),mid+.024*(1-t*t)+.105*(1-t**16)]
   const start=roofX-.227
   grid(coat,low?2:4,seg,(u,v)=>mix(cap(1,2*v-1),top(start-.12,2*v-1),u))
   const end=(t,z,d=0)=>[tail-(van?.155*(1-t**8):0)-d,t*wall(tail,z),z]
   // Close the crown against the curved door header at every subdivision.
   // Previously a 15 cm slit showed daylight through the top of the van.
   grid(coat,low?1:3,seg,(u,v)=>{
     const t=2*v-1,p=top(lerp(start-.12,tail,u),t)
     if(van)p[0]-=.155*(1-t**8)*u
     return p
   })
   grid(coat,seg,low?3:8,(u,v)=>end(2*u-1,lerp(van?.391:.23,top(tail,2*u-1)[2],v)))
   box(voids,0,0,.473,2*L-.51,1.331,.384)
   box(trimDark,L-.635,0,.989,.543,1.53,.143,-.091)
   box(black,nose-.128,0,base-.04,.359,1.65,.232)
   // Reinforced bumper, upper grille and dipped running lamps.
   const grille=(u,v,d=.027)=>rim((2*u-1)*(school?.597+.014*v:.539+.117*v),.562+.403*v,d)
   const vent=(u,v,d=.023)=>rim((2*u-1)*(.455+.086*v),.296+.128*v,d)
   grid(school?black:trimDark,seg,2,(u,v)=>rim((2*u-1)*1.001,.244+.301*v,.017))
   grid(voids,low?5:12,low?2:7,(u,v)=>grille(u,v))
   grid(voids,8,2,(u,v)=>vent(u,v,.05))
   if(!low){
    if(school){
     // The cutaway uses a black fleet grille. Behind its thick rails
     // the radiator has vertical fins and a narrow bright header lip.
     for(let j=0;j<12;j++)bead(trimDark,3,v=>grille(.039+j*.084,v,.035),.006)
     for(let j=0;j<3;j++)bead(black,12,u=>grille(u,.167+j*.341,.048),.024,5)
     bead(alloy,14,u=>grille(u,.984,.054),.009)
     bead(rubber,14,u=>rim(1.945*u-.973,.402,.044),.029,5)
    }else for(let j=0;j<6;j++)bead(j===4?alloy:trimDark,12,u=>grille(u,.083+j*.16,.039),.014,4)
    for(let i=0;i<2;i++){
      bead(black,13,u=>wind(i,2*u-1),.028,5)
      bead(school?black:trim,14,u=>grille(u,i,.044),.013)
      bead(school?black:trim,4,v=>grille(i,v,.042),.011)
      bead(black,7,u=>plus(wind(.055+.018*u,i-.87+.774*u),.021,0,.017),.011)
    }
    bead(trim,14,u=>rim(.087*cos(tau*u),.774+.055*sin(tau*u),.071),.011)
    ellipsoid(pupil,L+.063,0,.772,.015,.074,.046)
    bead(black,12,u=>rim(1.946*u-.973,.541,.035),.018)
   }
   const arches=van?[back,front]:[front],arch=.451
   for(let s of [-1,1]){
     let left=tail
     for(const a of [...arches,edge+arch]){
       const right=a-arch
       if(right>left){
         const part=(u,v)=>{let x=lerp(left,right,u);return side(s,x,lerp(.249,hoodZ(x),v))}
         grid(coat,low?2:5,low?3:7,part)
         grid(trimDark,low?1:4,2,(u,v)=>plus(part(u,v*.14),0,s*.018,0))
       }
       if(a<edge){
         const n=low?7:16
         const p=(u,r,d=0)=>side(s,a-r*cos(u*PI),tire+r*sin(u*PI),d)
         grid(coat,n,low?1:4,(u,v)=>{
          const [x,,z]=p(u,arch)
          return side(s,x,lerp(z,hoodZ(x),v))
         })
         grid(trimDark,n,2,(u,v)=>p(u,arch+.046*v,.014+.017*sin(PI*v)))
         grid(voids,n,1,(u,v)=>p(u,arch,.021-.342*v))
         for(let e of [-1,1])grid(trimDark,1,1,(u,v)=>side(s,a+e*(arch+.046*v),.249+u*(tire-.249),.018))
       }
       left=a+arch
     }
     const lens=school?(u,v,d=.025)=>rim(s*(.612+.369*u),.568+.403*v+.008*u,d):
       (u,v,d=.025)=>rim(s*lerp(.568+.108*v,.982,u),.684+.091*u+(.259-.055*u)*v,d)
     grid(school?black:pupil,6,3,(u,v)=>lens(u,v),s<0)
     if(school){
       // Sealed rectangular beams with a separate amber corner and
       // lower indicator. Give the lens a shallow ribbed glass face.
       const lamp=(mat,u,v,w,h,d)=>grid(mat,low?3:6,2,(a,b)=>lens(u+a*w,v+b*h,d),s<0)
       lamp(alloy,.083,.352,.702,.548,.044)
       lamp(ice,.139,.398,.582,.454,.052)
       const reflector=(mat,outer,depth)=>{
        grid(mat,1,low?6:12,(v,u)=>{
         const r=outer*(.021+.979*v)
         return lens(.43+.227*r*cos(tau*u),.632+.174*r*sin(tau*u),depth+.006*r)
        },s<0,true)
       }
       reflector(alloy,1,.057)
       reflector(daylight,.483,.068)
       lamp(beacon,.814,.069,.128,.837,.043)
       lamp(indicator,.084,.074,.699,.199,.043)
       if(!low){
         for(let j=0;j<7;j++)bead(ice,3,v=>lens(.166+.088*j,.401+.446*v,.075),.0026)
         for(let j=0;j<2;j++){
           bead(rubber,6,u=>lens(u,j,.034),.013)
           bead(rubber,4,v=>lens(j,v,.033),.011)
         }
         bead(black,6,u=>plus(hood(u,s*.88),0,0,.006),.006)
         const stamp=(a,b)=>side(s,rear+.542-s*.192*a,.867+.051*b,.022)
         decal(stamp(-1,-1),stamp(1,-1),stamp(1,1),stamp(-1,1),1282,1000,60,23)
         box(rubber,L-.051,s*.621,.379,.081,.102,.173)
       }
     }else if(low)grid(ice,4,1,(u,v)=>lens(u,.13+.47*v,.041),s<0)
     else{
       for(let i=0;i<2;i++){
         bead(black,7,u=>lens(u,i,.032),.012)
         bead(black,3,v=>lens(i,v,.033),.009)
         grid(i?ice:alloy,12,2,(u,v)=>lens(.265+i*.408+v*.201*cos(tau*u),.51+v*.348*sin(tau*u),.055-v*.018))
       }
       bead(daylight,7,u=>lens(u,.086,.049),.014)
       bead(indicator,3,u=>lens(.93,.093+u*.77,.038),.029)
       grid(voids,4,1,(u,v)=>rim(s*(.654+.192*u),.291+.14*v,.041))
       bead(ice,3,u=>rim(s*(.684+.125*u),.36,.056),.024)
       bead(black,6,u=>plus(hood(u,s*.88),0,0,.006),.006)
     }
     grid(glass,low?2:5,low?2:5,(u,v)=>q(s,.051+.922*u,v),s>0)
     for(let i of [0,1])grid(coat,1,4,(u,v)=>q(s,i===1?.971+.029*u:u*.052,v))
     grid(coat,2,low?2:5,(u,v)=>side(s,lerp(rear,cap(v,s)[0],u),cap(v,s)[2]))
     bead(coat,6,u=>wind(u,s),.057,low?3:6)
     bead(coat,4,v=>q(s,0,v),.067,low?3:5)
     bead(black,4,u=>q(s,u,0),.035,4)
     const mirror=[nose-.438,s*(W+.125),1.534]
     strut(trimDark,q(s,.737,.081),mirror,.047)
     box(black,...mirror,.125,.197,.312,-.012)
     if(!low){
       box(alloy,...plus(mirror,-.064,0,0),.023,.171,.267,-.014)
       box(trimDark,...plus(mirror,-.083,0,-.051),.018,.18,.015)
       box(trimDark,...plus(mirror,.022,0,.142),.115,.195,.029)
       bead(school?beacon:ice,4,u=>plus(mirror,.071,s*(.065-.114*u),-.056),school?.021:.011)
     }
     if(van)grid(coat,low?2:5,low?3:8,(u,v)=>side(s,lerp(tail,rear,u),lerp(base,mid,v),.009*sin(PI*v)*sin(PI*u)))
     if(!low){
       bead(black,5,v=>q(s,.822,v),.018)
       bead(black,5,u=>q(s,u,1),.025)
       bead(black,6,v=>plus(q(s,.965,v),-.015,0,0),.026,5)
       bead(black,5,u=>side(s,rear+.078,lerp(.363,base,u),.008),.007)
       bead(black,4,u=>side(s,nose-.199+.155*u,lerp(base,tire+arch+.067,u),.009),.007)
       bead(black,5,u=>side(s,lerp(rear+.078,front-arch-.04,u),.353,.01),.006)
       box(black,rear+.302,s*(wall(rear,1.088)+.012),1.088,.228,.042,.05)
       box(indicator,nose-.438,s*(W+.219),1.482,.059,.012,.028)
       const shift=van?-.095:0
       box(cloth,rear+.351+shift,.414*s,1.398,.155,.421,.68,-.036)
       headrest(rear+.334+shift-(s>0?.031:0),.415*s,1.781)
       box(black,rear+.412+shift,.414*s,.943,.457,.458,.14)
       bead(trimDark,4,u=>side(s,lerp(tail,start,u),mid-.036,.007),.025)
     }
   }
   if(!low){
     const hub=rear+(van?1.014:.967)
     driver(rear+(van?.445:.54),.416,van?1.799:1.81,hub,1.494,.19,false,van)
     strut(black,[nose,.416,1.2],[hub,.416,1.494],.046)
    box(black,nose-.29,0,1.268,.34,2*W-.339,.179)
    box(black,nose-.47,0,1.266,.046,.27,.219,-.025)
   }
   if(school){
    cutaway(L,W,H,rear,back,roofX+.215,tire)
   }else if(van){
    const run=L+rear,center=(rear-L)*.5
    // The opaque bulkhead confines views through the far side glass to
    // the passenger cab. The cargo hold is sealed even at distant LOD.
    box(cloth,rear-.096,0,1.413,.038,1.664,1.883)
    box(trimDark,-L-.041,0,.319,.22,2*W-.061,.197)
    bead(black,8,v=>end(0,.409+v*1.94,.012),.01)
    for(const s of [-1,1]){
      // A fluted lens rounds the body corner. The folded outer return
      // remains visible from the side, and the lower hinge clears it.
      const lamp=(u,v,d=.024)=>{
        const cap=.023*(2*v-1)**8
        return end(s*(.77+.018*v+cap+u*(.204-.02*v-2*cap)),
          .651+.893*v+.023*u,d+.012*sin(PI*u))
      }
      if(!low)grid(black,4,6,(u,v)=>lamp(-.042+1.084*u,-.013+v*1.026,.015))
      grid(garnet,low?2:4,low?3:7,(u,v)=>lamp(u,v,.027))
      grid(ruby,1,low?3:6,(u,v)=>lamp(.734+.171*u,.045+.878*v,.041))
      for(const [z,h,part] of [[.079,.241,stopLens],[.381,.11,ice],[.561,.165,stopLens],[.783,.123,indicator]]){
        grid(part,low?1:3,1,(u,v)=>lamp(.105+.583*u,z+v*h,.046))
        if(!low&&part===stopLens){
          for(const j of [0,1])grid(ruby,3,1,(u,v)=>lamp(.084+.739*u,z+j*(h-.046)+.046*v,.055))
          grid(ruby,1,2,(u,v)=>lamp(.081+.096*u,z+h*v,.056))
        }
      }
      // Fold the return at the tangent. A chord from the outer door to
      // the side used to disappear inside the rounded sheet metal.
      const returnLens=(u,v,d=0)=>{
        const a=lamp(.953,.047+.914*v,.026+d)
        const corner=side(s,tail-.031-d,a[2],.02+d)
        return u<.5?mix(a,corner,u*2):mix(corner,side(s,tail+.117,a[2],.016+d),2*u-1)
      }
      grid(garnet,2,low?2:4,(u,v)=>returnLens(u,v))
      grid(ruby,2,low?1:3,(u,v)=>returnLens(.225+.55*u,.079+.692*v,.01))
      grid(indicator,2,1,(u,v)=>returnLens(.171+.658*u,.821+.116*v,.011))
      if(low)continue
      for(let x of [tail+.199,rear-.152,center-.026]){
        bead(black,10,u=>side(s,x,.36+u*1.864,.005),.006)
      }
      bead(trimDark,8,u=>side(s,lerp(tail+.127,rear,u),.997,.009),.046,5)
      bead(trim,8,u=>side(s,lerp(tail+.127,rear,u),1.039,.023),.006)
      bead(trimCoat,7,u=>side(s,lerp(tail+.127,rear,u),1.347,.013),.019)
      box(black,rear-.281,s*W,1.095,.236,.054,.07)
      for(let z of [.596,1.887]){
        bead(alloy,5,t=>end(s*(.694+.279*t),z,.024),.019,5)
        bead(trimDark,1,t=>end(s*.891,z+(t-.5)*.081,.048),.024,6)
      }
      for(let u of [.07,.85])bead(trimDark,6,t=>end(s*u,.47+1.792*t,.012),.009)
      box(black,-L-.025,s*.159,1.15,.055,.164,.063)
      bead(ruby,4,t=>end(s*.276*t,2.274,.032),.024)
      for(let i=0;i<3;i++)bead(trimCoat,5,u=>[lerp(tail+.328,roofX-.486,u),s*(.147+i*.201),H+.008],.017)
      // Finish the two quarters independently. Corporate artwork follows
      // the taper while a small unit mark is repeated below the door.
      // Follow the curved shoulder with four adjoining strips. A single
      // flat decal cut into the pressed panel along its centreline.
      const label=(u,v)=>side(s,center-1.032*s*u,1.818+.331*v,.023)
      for(let i=0;i<4;i++){
        const a=i*.5-1,b=a+.5
        decal(label(-1,a),label(1,a),label(1,b),label(-1,b),258,386+24*(3-i),252,24)
      }
      const badge=(u,v)=>side(s,rear+.397-.245*u*s,.881+.079*v,.027)
      decal(badge(-1,-1),badge(1,-1),badge(1,1),badge(-1,1),258,386,252,96)
      // Narrow bonded side moulding and a small high amber repeater.
      for(const [l,r] of [[tail+.139,back-.462],[back+.462,rear-.15]])
        bead(trimDark,4,t=>side(s,lerp(l,r,t),.645,.019),.034,4)
      box(beacon,tail+.173,s*(wall(tail,2.144)+.012),2.144,.123,.037,.047)
      box(garnet,tail+.108,s*(wall(tail,.612)+.021),.612,.084,.041,.068)
      const wing=(u,v)=>end(s*.387-.289*u,1.779+.102*v,.049)
      if(s>0)decal(wing(-1,-1),wing(1,-1),wing(1,1),wing(-1,1),258,386,252,96)
      const unit=(u,v)=>s>0?end(-.438-.129*u,2.009+.049*v,.054):
        side(s,rear+.849-.109*u*s,1.085+.042*v,.018)
      decal(unit(-1,-1),unit(1,-1),unit(1,1),unit(-1,1),1282,1254,60,23)
      bead(trimCoat,6,t=>end(s*(.063+t*.622),1.405,.017),.021,4)
      // Recessed upper door stampings and return lips, framed by the
      // pressed steel surround. No extra glass pass or decal material.
      const stamp=(a,h,d)=>end(s*(.073+.624*a),1.447+.697*h,d)
      grid(trimCoat,5,4,(a,h)=>stamp(a,h,.012))
      for(const t of [0,1]){
        bead(t?alloy:trimCoat,5,u=>stamp(u,t,.023),.017)
        bead(trimCoat,4,u=>stamp(t,u,.019),.015)
      }
      for(const h of [.61,.846])bead(trimCoat,6,t=>end(s*(.26+t*.484),h,.012),.009)
      box(black,-L-.05,s*.742,.301,.028,.216,.054)
      box(garnet,-L-.163,s*.742,.302,.014,.174,.03)
    }
    {
      // Mount the rack on the two roof channels. All the attachment
      // points below use the same body coordinates as the curved roof.
      const bars=[rear-.29,center-.755],front=center+.309+(run+.102)/2
      const foot=front-run-.102
      head=[0,1]
      for(const x of bars){
        box(black,x,0,H+.069,.074,1.708,.065)
        if(!low)for(const s of [-1,1]){
          box(trimDark,x,s*.737,H+.016,.174,.092,.095)
          box(alloy,x,s*.802,H+.089,.072,.032,.087)
        }
      }
      head=[0,2]
      for(const s of [-1,1])box(alloy,center+.309,s*.273+.208,H+.135,run+.102,.042,.082)
      for(let j=0;j<11;j++){
        const x=center-1.136+j*.305
        if(low)quad(alloy,[x-.026,-.069,H+.154],[x+.026,-.069,H+.154],[x+.026,.481,H+.154],[x-.026,.481,H+.154])
        else box(trimCoat,x,.204,H+.135,.047,.563,.043)
      }
      if(!low){
        for(const side of [-1,1])for(const x of [foot,front])
          box(trimDark,x,side*.273+.208,H+.135,.077,.058,.097)
        // The webbing goes over both stiles, down the outside of the
        // ladder and under each crossbar. The clasp sits on the curb end.
        const strap=matte(0xc34b22,.51,.099,.014)
        head=[0,4]
        for(const x of bars){
          const path=[[-.096,.029],[-.128,.089],[-.084,.179],[.501,.179],[.54,.084],[.501,.029],[-.096,.029]]
          grid(strap,6,1,(u,v)=>{
            const [y,h]=path[Math.round(u*6)]
            return [x+(v-.5)*.042,y,H+h]
          })
        }
        head=[0,2]
        for(const x of bars)box(black,x,-.106,H+.146,.064,.037,.052)
      }
      // A capped conduit carrier runs on the opposite side of the rack.
      head=[0,3]
      const t=(x,r,u)=>[x,-.438+r*cos(u*tau),H+.179+r*sin(u*tau)]
      grid(trimCoat,low?5:9,1,(u,v)=>t(lerp(foot,front,v),.077,u))
      for(const x of [foot,front]){
        const end=x===foot?-1:1
        grid(trimDark,low?5:9,1,(u,v)=>t(x+(low?0:.024*end),.001+.08*v,u))
        if(!low)grid(black,9,1,(u,v)=>t(x+end*(v-.5)*.048,.081,u))
      }
      if(!low)for(const x of bars)grid(trimDark,9,1,(u,v)=>t(x+(v-.5)*.051,.082,u))
      head=null
    }
   }else{
    const tall=1.016,cw=W,run=L+rear-.04,center=(rear-L-.04)*.5,top=H-.034
    if(loading)cargoBay(L,W,center,run,top,tall)
    else box(coat,center,0,(top+tall)*.5,run,cw*2,top-tall)
    box(trimDark,center,0,tall-.087,run,cw*1.85,.182)
    if(!low){
      // Tail-lift platform, knuckle pins and a folded safety bar.
      box(trimDark,-L-.109,0,.429,.133,cw*1.904,.128)
      box(alloy,-L-.178,0,.421,.027,cw*1.91,.046)
      for(let s of [-1,1]){
        box(black,-L-.064,s*.619,.609,.091,.093,.421)
        box(alloy,-L-.119,s*.619,.769,.062,.067,.19)
        for(let i=0;i<3;i++)box(i%2?ice:garnet,-L-.157,s*(.177+.301*i),.427,.045,.289,.068)
      }
      // Folded steel panels and high-mounted stop lamp.
      if(!loading)for(let j=0;j<8;j++)box(trimCoat,-L-.012,0,1.246+.231*j,.014,2*cw-.115,.016)
      box(trimDark,-L-.046,0,top-(loading?.161:.334),.064,.901,.142)
      box(ruby,-L-.082,0,top-(loading?.158:.327),.027,.452,.048)
    }
    box(trimDark,-L-.021,0,.43,.21,cw*2,.171)
    box(black,-L+.096,0,.727,.27,cw*2-.109,.423)
    box(trimDark,-L-.06,0,.731,.042,cw*2-.13,.371)
    box(trimCoat,-L-.088,0,.821,.035,cw*1.85,.039)
    if(!low)for(const p of [-.93,-.16,0,.16,.93]){
     box(beacon,rear+.038,p*(cw-.053),top-.086,.078,.078,.044)
     box(garnet,-L-.029,p*(cw-.053),top-.086,.069,.084,.042)
    }
    box(trimCoat,center,0,top,run+.057,cw*2+.033,.06)
    for(const s of [-1,1]){
     box(trimCoat,center,cw*s,tall+.036,run,.057,.081)
     box(ruby,-L-.1,(cw-.148)*s,.664,.11,.177,.127)
     box(indicator,-L-.1,(cw-.148)*s,.785,.11,.163,.062)
     if(!low){
      box(black,back-.506,s*(W-.184),.403,.035,.363,.604)
      box(alloy,back-.532,s*(W-.184),.213,.018,.351,.032)
      for(const f of [rear-.062,-L+.044])box(trimCoat,f,cw*s,(top+tall)*.5,.063,.043,top-tall)
      if(!loading){
       box(trimDark,-L-.034,.012*s,(top+tall)*.5,.018,.019,top-tall)
       for(let u of [.16,.71])box(trimDark,-L-.048,(cw-.143)*s,lerp(tall,top,u),.059,.216,.045)
       box(trim,-L-.042,.182*s,(top+tall)*.5,.033,.032,top-tall-.21)
      }
      for(let j=0;j<=11;j++){
       box(trimCoat,center,s*cw,tall+.2+j*.177,run-.096,.017,.019)
       if(j%2===0)box(j<6?garnet:ice,lerp(-L+.27,rear-.27,j/11),s*(cw+.033),tall+.04,.297,.012,.063)
      }
      const label=(u,v)=>[center-s*u*1.957,s*(cw+.022),2.208+.716*v]
      decal(label(-1,-1),label(1,-1),label(1,1),label(-1,1),258,516,252,96)
      const rearMark=(u,v)=>[-L-.045,.586*s-.34*u,2.136+.137*v]
      if(s>0&&!loading)decal(rearMark(-1,-1),rearMark(1,-1),rearMark(1,1),rearMark(-1,1),258,516,252,96)
      const badge=(u,v)=>side(s,rear+.469-.351*u*s,.856+.132*v,.028)
      decal(badge(-1,-1),badge(1,-1),badge(1,1),badge(-1,1),258,516,252,96)
      // Hinges and conspicuity strip at the rear corner. Stainless tool
      // locker and tubular rub rails break up the long dark undercarriage.
      for(let j=0;j<3;j++){
        const z=1.266+.803*j
        box(alloy,-L-.073,s*(cw-.094),z,.093,.079,.183)
        box(trim,-L-.079,s*(cw-.161),z,.046,.148,.036)
        box(beacon,-L+.253+j*2.124,s*(cw+.038),1.118,.141,.031,.054)
      }
      box(trimDark,center+.681,s*(cw-.173),.593,1.421,.286,.489)
      box(trimCoat,center+.681,s*(cw-.016),.594,1.331,.044,.419)
      box(trimDark,center+.681,s*(cw+.018),.683,.136,.023,.058)
      for(let j of [-1,1])box(alloy,center+.681+j*.517,s*(cw+.024),.404,.104,.039,.039)
      box(trimDark,center+.921,s*(cw-.051),.307,1.963,.117,.053)
     }
    }
   }
   commercialWheels(W,front,back,tire,van,trimDark)
   if(!low)for(const s of [-1,1]){
    const z=s===1?.485:van?.958:.634,l=s===1?.083:van?.057:school?.056:.126
    box(black,s*(L+l-.022),0,z,.036,.326,.179)
    const plate=(u,v)=>[s*(L+l),s*.15*u,z+v*.079]
    decal(plate(-1,-1),plate(1,-1),plate(1,1),plate(-1,1),2,1,252,126)
   }
   contact(0,0,L+.311,W+.34,.66)
   contact(0,0,L+.103,W+.105,.87)
   if(!low)contact((rear-L)*.5,0,(rear+L)*.5+.19,W+.237,.417,H*.86)
 }
 function commercialWheels(W,front,back,tire,van,trimDark){
   const steel=matte(van?0x989d9f:0x86898a,.33,.49,.107)
   for(const x of [front,back])for(const s of [-1,1]){
    const outer=W-.05,segments=low?10:deep?24:30
    const ring=(t,r,a)=>[x+tire*r*cos(t),s*(outer-a),tire*(1+r*sin(t))]
    if(!low&&!van&&x===back){bead(trimDark,15,t=>ring(PI*t,1.125,.013),.035);grid(trimDark,14,1,(u,v)=>ring(PI*u,1.123,.01+v*.278))}
    pivot=[tire-.145,-x]
    grid(rubber,1,segments,(v,u)=>ring(tau*u,1,.262*v),true,true)
    grid(rubber,low?1:2,segments,(v,u)=>ring(tau*u,.516+.484*v,-.017*(1-v)-.019*sin(PI*v)),true,true)
    if(low)grid(steel,1,segments,(v,u)=>ring(tau*u,.001+.56*v,-.039),true,true)
    else{
     // One pressed steel disc, complete rolled lip, vent holes and a
     // dished cap. The old six bars sat clear of the rotating wheel face.
     const dish=r=>-.052+max(0,r-.275)*.082
     grid(steel,2,segments,(v,u)=>{const r=.003+.544*v;return ring(tau*u,r,dish(r))},true,true)
     grid(cut,2,segments,(v,u)=>ring(tau*u,.497+.083*v,-.034-.017*sin(PI*v)+.015*v),true,true)
     grid(spinel,1,16,(v,u)=>ring(tau*u,.004+.234*v,-.071+.014*v),true,true)
     grid(steel,1,12,(v,u)=>ring(tau*u,.004+.09*v,-.076+.004*v),true,true)
     const holes=van?9:8
     for(let j=0;j<holes;j++){
       const a=tau*j/holes
       grid(voids,deep?5:7,1,(u,v)=>{
         const r=.393+.068*v*sin(tau*u)
         return ring(a+.178*v*cos(tau*u),r,dish(r)-.003)
       })
     }
     if(!deep)for(let j=0;j<6;j++)grid(cut,5,1,(u,v)=>
       ring(tau*j/6+v*.16*cos(u*tau),.166+.029*v*sin(u*tau),-.066))
    }
    pivot=null
    contact(x,s*(W-.184),.467,.241,.91)
   }
 }
 // Riveted walk-in body. The cab, full-height sliding doors and cargo
 // shell share the same roof. Seats and windscreen are higher than the
 // conventional truck's. See research/avenue-lanes.md for references.
 function parcel(L,W,H){
   const nose=L-.086,tail=-L+.174,front=L-.88,back=-L+1.18,tire=.391
   const header=H-.419,post=front-.121,sill=1.427,roof=post-.159,rear=1.14
   const heavy=matte(0x292c30,.51,.22,.014),seal=matte(0x171b1e,.673,.11,.008)
   const sheet=matte(0xacaeac,.416,.54,.05),amber=matte(0xe6aa37,.294,.29,.079)
   const pale=matte(0xedebe4,.421,.132,.088),gasket=matte(0x0b1019,.34,.16,.01)
   const span=W-.021,lip=tail+.055,hood=end=>sill-.23*end
   const wind=(u,v,d=0)=>[lerp(post,roof,v)+.042*(1-u*u)+d,span*u,lerp(sill,header,v)+.014*(1-u*u)]
   const edge=(u,v,d=0)=>[lerp(post,nose-.048,u)-.05*v*v+d,(W-.135)*v,
    hood(u)+.052*(1-v*v)+.032*sin(PI*u)]
   const gutter=(s,d=0)=>s*(span+d)
   const seg=low?6:14
   // Camber the roof and roll the outer 65 mm into the rain channels.
   grid(coat,2,seg,(u,v)=>{
    const t=2*v-1
    return [lerp(tail,roof,u),span*t,H-.067*abs(t)**6-.016*t*t]
   })
   grid(coat,3,seg,(v,u)=>mix(wind(2*u-1,1),[roof,span*(2*u-1),H-.083*(2*u-1)**2],v))
   grid(glass,2,seg,(v,u)=>wind(2*u-1,v),true)
   grid(coat,low?2:5,seg,(u,v)=>edge(u,2*v-1))
   grid(coat,seg,2,(u,v)=>{
    const t=2*u-1
    return mix([nose-.063*t*t,(W-.135)*t,.423],edge(1,t),v)
   })
   box(voids,-.081,0,.493,2*L-.612,1.499,.326)
   box(heavy,nose+.013,0,.424,.224,2*W-.134,.228)
   box(black,nose-.067,0,.574,.162,2*W-.286,.074)
   box(heavy,nose-.068,0,.914,.101,1.218,.619)
   box(intake,nose+.004,0,.914,.049,1.119,.552)
   box(heavy,post-.125,0,1.361,.559,1.882,.19)
   box(cloth,rear-.014,0,1.766,.061,2*span-.02,2.25)
   box(coat,tail+.048,0,H*.5+.328,.097,2*span,H-.673)
   box(heavy,tail-.012,0,1.845,.068,2*span-.184,2.398)
   box(sheet,tail-.057,0,1.854,.035,2*span-.268,2.256)
   box(heavy,-L-.004,0,.464,.298,2*span+.027,.184)
   box(black,-L+.111,0,.628,.164,1.744,.101)
   if(!low){
    for(let i=0;i<8;i++)box(sheet,nose+.029,0,.672+.068*i,.034,1.092,.025)
    for(let y of [-.304,.304])box(heavy,nose+.042,y,.912,.024,.021,.54)
    box(trim,nose+.033,0,1.217,.04,1.244,.058)
    box(black,nose+.064,0,1.212,.034,.29,.093)
    box(amber,nose+.086,0,1.212,.014,.151,.029)
    for(let j=0;j<13;j++)box(heavy,tail-.077,0,.775+j*.17,.012,1.829,.014)
    box(black,tail-.094,0,1.024,.082,.043,.394)
    box(trim,tail-.14,0,1.162,.078,.426,.035)
    box(heavy,tail-.12,0,.754,.084,.192,.079)
    box(black,tail-.067,0,H-.06,.138,.178,.091)
    ellipsoid(projector,tail-.13,0,H-.067,.038,.038,.038)
    for(let i=-4;i<=4;i++)box(i%2?pale:garnet,-L-.158,.218*i,.458,.009,.196,.054)
    for(let t of [0,1])bead(gasket,15,u=>wind(2*u-1,t,.012),.038,5)
    bead(heavy,4,v=>wind(0,v,.011),.023,5)
    for(let j=-2;j<3;j++){
      const y=.37*j
      box(heavy,roof+.032,y,H-.171,.058,.138,.076)
      ellipsoid(beacon,roof+.066,y,H-.169,.033,.054,.029)
    }
    for(let j=0;j<6;j++)box(sheet,lerp(tail+.425,roof-.479,j*.2),0,H-.019,.039,1.984,.057)
    driver(1.817,.447,2.239,2.238,1.872,.186)
    box(heavy,1.571,.447,1.817,.176,.47,.861,-.035)
    box(cloth,1.78,.447,1.416,.531,.47,.127)
    headrest(1.553,.447,2.269)
    strut(heavy,[2.31,.447,1.434],[2.238,.447,1.872],.056)
   }
   for(let s of [-1,1]){
     const wing=(u,v)=>[lerp(rear+.109,lerp(post,roof,v)-.079,u),gutter(s),lerp(sill+.033,header-.047,v)]
     // Full-height side sheet above the wheel wells. The door track
     // and entry step project slightly beyond the lower cladding.
     box(coat,(lip+rear)*.5,gutter(s,-.034),1.989,rear-lip,.068,2.184)
     box(coat,(rear+roof)*.5,gutter(s,-.035),H-.26,roof-rear+.031,.068,.409)
     box(coat,(rear+post)*.5,gutter(s,-.038),1.167,post-rear,.078,.552)
     box(coat,rear+.056,gutter(s,-.032),2.067,.114,.085,1.335)
     grid(glass,low?2:5,low?2:4,wing,s>0)
     grid(coat,1,4,(u,v)=>mix(wing(1,v),wind(s,v),u))
     box(coat,front-.51,gutter(s,-.089),.652,.104,.187,.514)
     grid(coat,low?2:5,1,(u,v)=>mix([lerp(post,nose-.105,u),lerp(gutter(s),s*(W-.133),u),.892],edge(u,s),v))
     quad(coat,[post,gutter(s),.892],wind(s,0),edge(0,s),[post-.05,s*(W-.135),.892])
     bead(heavy,4,v=>wind(s,v,.007),.038,low?3:6)
     bead(gasket,4,u=>wing(u,0),.031,4)
     bead(gasket,4,u=>wing(u,1),.029,4)
     box(heavy,(lip+roof)*.5,gutter(s,.009),H-.147,roof-lip,.044,.083)
     box(amber,(lip+rear)*.5,gutter(s,.009),1.246,rear-lip-.036,.022,.071)
     box(black,(lip+rear)*.5,gutter(s,.005),.933,rear-lip+.012,.04,.084)
     for(const [a,b] of [[lip,back-.479],[back+.479,rear],[front+.474,nose-.118]]){
       const side=b>front?gutter(s,-.156):gutter(s,-.04)
       box(coat,(a+b)*.5,side,.649,b-a,.079,.504)
       box(heavy,(a+b)*.5,side+s*.044,.434,b-a,.024,.079)
     }
     for(const axle of [front,back]){
       const y=axle===front?W-.09:span
       const arch=(u,d=0)=>[axle-.473*cos(u*PI),s*(y+d),tire+.473*sin(u*PI)]
       grid(coat,low?6:14,1,(u,v)=>mix(arch(u),[axle-.473*cos(u*PI),s*y,.907],v))
       grid(voids,low?6:14,1,(u,v)=>arch(u,-.28*v))
       bead(heavy,17,u=>arch(u,.013),.047,low?3:6)
       if(!low)box(seal,axle-.49,s*(W-.18),.337,.067,.293,.397)
     }
     box(seal,1.704,gutter(s,-.22),.671,1.105,.133,.465)
     for(let i=0;i<2;i++){
       box(sheet,1.704,gutter(s,-.092-.067*i),.388+.235*i,1.079,.251,.052)
       box(amber,1.704,gutter(s,.037-.067*i),.394+.235*i,1.013,.014,.023)
     }
     box(heavy,nose-.094,s*.749,.851,.17,.353,.453)
     box(ice,nose+.002,s*.753,.872,.049,.242,.224)
     box(daylight,nose+.031,s*.753,.876,.032,.168,.115)
     box(indicator,nose+.028,s*.753,.69,.045,.198,.068)
     box(heavy,tail-.099,s*.984,1.179,.039,.127,.847)
     for(let j=0;j<3;j++)box(j===1?indicator:ruby,tail-.128,s*.985,.958+.21*j,.026,.091,.144)
     const mirror=[post-.194,gutter(s,.209),2.014]
     strut(heavy,wind(s,.441),mirror,.038)
     box(black,...mirror,.094,.205,.436)
     if(low)continue
     box(pupil,...plus(mirror,-.054,0,.022),.026,.178,.351)
     box(trim,...plus(mirror,-.068,0,-.093),.028,.181,.023)
     strut(black,wind(s,.26),plus(mirror,0,0,-.141),.021)
     strut(black,wind(s,.71),plus(mirror,0,0,.141),.021)
     ellipsoid(pupil,...plus(mirror,.105,0,-.317),.055,.087,.091)
     bead(black,6,v=>wing(0,v),.019,5)
     bead(black,6,v=>wing(1,v),.019,5)
     bead(gasket,7,u=>plus(wind(s*(.937-.735*u),.093+.038*u),.028,0,0),.017,5)
     strut(black,wind(s*.36,.029),plus(wind(s*.568,.108),.029,0,0),.012)
     box(heavy,1.338,gutter(s,.019),1.248,.073,.036,.242)
     box(trim,1.339,gutter(s,.042),1.249,.031,.024,.184)
     box(black,rear,gutter(s,.011),1.896,.023,.058,1.912)
     box(trim,rear-.211,gutter(s,.018),1.321,.038,.052,.646)
     for(let i of [-1,1])box(black,rear-.211,gutter(s,.019),1.321+i*.321,.072,.069,.047)
     box(heavy,(roof+.114)*.5,gutter(s,.031),2.79,roof-.112,.061,.048)
     for(let j=0;j<6;j++){
       const x=lerp(tail+.117,rear-.061,j/5)
       box(sheet,x,gutter(s,.006),1.964,.016,.011,1.944)
       for(let n=0;n<13;n++){
         const z=1.054+n*.147
         quad(alloy,[x-.007,gutter(s,.016),z-.008],[x+.007,gutter(s,.016),z-.008],
           [x+.007,gutter(s,.016),z+.008],[x-.007,gutter(s,.016),z+.008])
       }
     }
     for(const x of [tail+.186,rear-.159,post-.227]){
       box(heavy,x,gutter(s,.018),2.932,.143,.027,.066)
       box(x<0?ruby:beacon,x,gutter(s,.038),2.935,.093,.016,.04)
     }
     const label=(u,v)=>[-1.248-1.186*s*u,gutter(s,.021),2.069+.438*v]
     decal(label(-1,-1),label(1,-1),label(1,1),label(-1,1),258,386,252,96)
   }
   const rearLogo=(u,v)=>[tail-.091,-.712*u,2.246+.251*v]
   if(!low)decal(rearLogo(-1,-1),rearLogo(1,-1),rearLogo(1,1),rearLogo(-1,1),258,386,252,96)
   for(const s of [-1,1]){
     const x=s>0?nose+.131:-L-.169,z=s>0?.434:.462
     box(black,x-s*.015,0,z,.034,.338,.174)
     const p=(u,v)=>[x+s*.01,.15*u*s,z+.078*v]
     if(!low)decal(p(-1,-1),p(1,-1),p(1,1),p(-1,1),2,1,252,126)
   }
   commercialWheels(W,front,back,tire,true,heavy)
   contact(0,0,L+.251,W+.314,.612)
   contact(0,0,L+.106,W+.124,.921)
   if(!low)contact(-.511,0,L-.279,W+.231,.41,H*.881)
 }
 let deep=!!k.eco,low=false
 function park(length,width,height,style,tag){
  const L=length/2,W=width/2,H=height,hatch=style==='hatch',estate=style==='wagon'||style==='suv'||style==='taxi',suv=style==='suv'||style==='taxi'
  const cream=style==='hatch'&&tag===2
  const carrier=tag===10,plug=tag===11,hybrid=tag===15
  const upright=style==='suv'&&(tag===0||carrier),cab=style==='taxi',hire=cab||carrier||plug||hybrid
  const ev=style==='electric',sport=style==='sport'||ev,tour=style==='wagon',sedan=style==='sedan'||ev
  const premium=tag===0
  privacyGlass=premium?.792:carrier?.758:cab?.72:.674
  const paint=coat=matte(0xffffff,cream?.278:hire?.225:sport?.184:.211,cream?.26:hire?.163:.351,cream?.072:hire?.052:.083)
  if(style==='parcel')return parcel(L,W,H)
  if(style==='van'||style==='truck'||style==='loading'||style==='school')return commercial(L,W,H,style==='van',style==='loading',style==='school')
  // The compact hybrid has a higher belt, angled rear quarter and squared
  // polymer fender caps. Reference https://commons.wikimedia.org/wiki/File:Toyota_RAV4_Hybrid_NYC_Taxi.jpg
  const compact=tag===8
  const R=suv||plug?.362:hatch?.303:.331,arch=R+.047
  const wheels=[-L*(hatch?.664:.591),L*(hatch?.641:suv||plug?.628:.598)]
  const rounded=hatch?.326:carrier?.197:premium?.227:cab?.303:compact?.36:hybrid?.36:sport?.47:.41,corner=L-rounded
  const frontBase=L*(carrier?.539:cab?.453:premium?.406:ev?.348:sport?.369:hatch?.49:hybrid?.456:.428),backBase=-L*(carrier?.904:premium?.886:cab?.861:estate?.817:hatch?.79:ev?.782:sport?.793:hybrid?.701:.627)
  const frontTop=L*(carrier?.075:premium?.154:cab?.058:suv?.025:hatch?.074:ev?-.044:sport?-.03:hybrid?.061:.007),backTop=-L*(carrier?.835:premium?.812:cab?.648:suv?.598:tour?.708:hatch?.677:ev?.446:sport?.42:hybrid?.448:.335)
  const shoulder=x=>(upright?1.13:cab?1.098:suv?1.065:.985)-(upright?.023:suv?.044:.043)*x-(upright?.027:suv?.053:.096)*(x/L)**4+(hatch?.025:0)
   +(cab?.017:compact?.049:tour?.033:0)*max(0,min(1,(-x-.946)/.91))
  const waist=(x,z)=>{
   const rise=(z-.155)/(shoulder(x)-.155)
   const axle=x<0?wheels[0]:wheels[1],flare=Math.exp(-((x-axle)**2)*2.98)
   const ridge=Math.exp(-((rise-(suv?.847:.803))**2)*131),scallop=Math.exp(-((rise-.344)**2)*91)
   // A full-size SUV has nearly vertical corners ahead of the bumper.
   // Preserve that section right down to the rear wheel, including at LOD.
   if(upright)return W-(x<0?.022:.052)*(x/L)**6-.025*(1-rise)**3-(premium?.027:.033)*rise
     +.009*sin(PI*rise)+(premium?.021:.017)*ridge-.009*scallop+.024*flare*sin(rise*PI)
   return W-.084*(x/L)**6-.082*(1-rise)**3-.046*rise+.028*sin(PI*rise)+(cab?.041:sport?.035:.026)*ridge-(compact?.029:cab?.032:.016)*scallop+(suv?.038:.024)*flare*sin(rise*PI)
  }
  const body=(x,z,side,d=0)=>[x,side*(waist(x,z)+d),z]
  const camber=upright?.052:cab?.071:ev?.102:sport?.085:.069
  const rail=x=>{
   const t=(x-backTop)/(frontTop-backTop)
   return H-camber-(upright?.022:cab?.041:suv?.079:sport?.103:.069)*(t*2-1)**2
  }
  const sill=(x,side)=>body(x,shoulder(x),side)
  const crown=(x,side)=>[x,side*(W-(premium?.108:carrier?.126:cab?.174:suv?.211:sport?.242:.216)-.027*(x/L)**2),rail(x)]
  const cabin=(bottom,top,v,side,d=0)=>{
   const f=mix(sill(bottom,side),crown(top,side),v)
   return plus(f,0,side*(d+.033*sin(PI*v)),.022*sin(PI*v))
  }
  // Rake the B-pillar on short roofs. An upright post would cross
  // the A-pillar on the fastbacks, turning over the top of the pane.
  const brow=min(-.119,frontTop-.096-min(.174,(frontTop-backTop-.376)*.303))
  const wheelSide=W-.133
  const archAt=(x,a,r,side,off=0)=>body(x-r*cos(a),R+r*sin(a),side,off)
  // The same roof number is used at both ends and at both detail levels.
  // A hired car switches off its number panel, independent of headlamps.
  function numberBox(e,x,y){
    box(black,x,0,y,.158,.487,.154)
    const face=(a,b)=>[x+e*.083,-a*e*.176,y+b*.06]
    decal(face(1,-1),face(-1,-1),face(-1,1),face(1,1),258,130,252,92)
    if(low)return
    box(black,x,0,y+.079,.173,.48,.012)
    for(const j of [-1,1]){
      box(beacon,x+e*.042,j*.214,y,.081,.04,.104)
      for(const f of [-1,1])box(black,x+e*.084,j*.214,y+.019*f,.006,.046,.004)
    }
  }
  if(low){
   // Retain each near model's real profile and wheelbase at distance.
   for(let side of [-1,1]){
    for(let [a,b] of [[-corner,wheels[0]-arch],[wheels[0]+arch,wheels[1]-arch],[wheels[1]+arch,corner]])
     grid(paint,2,2,(u,v)=>{let x=lerp(a,b,u);return body(x,lerp(.155,shoulder(x),v),side)})
    for(const cx of wheels){
     grid(paint,6,1,(u,v)=>{let x=cx-arch*cos(u*PI);return body(x,lerp(R+arch*sin(PI*u),shoulder(x),v),side)})
     const ring=(t,r,d)=>[cx+R*r*cos(t),side*(W-d),R*(1+r*sin(t))]
     pivot=[R-.145,-cx]
     grid(rubber,9,1,(u,v)=>ring(u*tau,1,.022+v*.189))
     grid(rubber,9,1,(u,v)=>ring(u*tau,.5+.5*v,.023))
     grid(brake,9,1,(u,v)=>ring(u*tau,.01+.55*v,.019))
     grid(alloy,9,1,(u,v)=>ring(u*tau,.429+.134*v,.018))
     pivot=null
     contact(cx,side*wheelSide,.446,.247,.848)
    }
    grid(glass,4,2,(u,v)=>cabin(lerp(frontBase,backBase,u),lerp(frontTop,backTop,u),v,side),side<0)
    grid(black,1,1,(u,v)=>cabin(-.225+.114*u,brow-.116+.116*u,v,side,.016))
    // Carry the mirror silhouette, lower sash and sill into street range.
    const x=frontBase-.178,z=shoulder(x)+.052
    box(black,x,side*(W+.041),z,.141,.192,.103)
    grid(paint,1,1,(u,v)=>[x+.081-.019*u,side*(W-.024+.159*u),z-.025+.071*v])
    grid(trim,4,1,(u,v)=>cabin(lerp(backBase,frontBase,u),lerp(backTop,frontTop,u),.036*v,side,.013))
    grid(black,2,1,(u,v)=>body(lerp(wheels[0]+arch,wheels[1]-arch,u),.166+.088*v,side,.018))
    for(let e of [-1,1]){
     grid(paint,1,2,(u,v)=>cabin((e===1?frontBase:backBase)-u*.152*e,(e===1?frontTop:backTop)-u*.141*e,v,side,.026))
    }
   }
   const roof=(x,t)=>plus(crown(x,t),0,0,camber*(1-t*t))
   grid(paint,2,4,(u,v)=>roof(lerp(backTop,frontTop,u),2*v-1))
   for(const e of [-1,1]){
    const bottom=e<0?backBase:frontBase,top=e<0?backTop:frontTop
    grid(glass,2,4,(u,v)=>mix(sill(bottom,2*v-1),roof(top,2*v-1),u),e>0)
    const rim=(t,y,d=0)=>[e*(L-rounded*t**4+d),t*waist(e*corner,y),y]
    grid(paint,2,6,(u,v)=>mix(sill(bottom,v*2-1),rim(v*2-1,shoulder(e*corner)),u))
    grid(paint,6,2,(u,v)=>rim(2*u-1,lerp(.154,shoulder(e*corner),v)))
    // Radiator opening, running lights, valance and high stop lamp still
    // read at 40–100 m. Reuse the body batch and its per-driver lamp bits.
    const rear=e<0
    const line=(mat,w,z,h,d,n=4)=>grid(mat,n,1,(u,v)=>rim(w*(u*2-1),z+h*v,d))
    line(black,.947,.158,rear&&suv?.136:.074,.016,6)
    if(!rear){
     if(!ev){
      const g=(u,v,d)=>{
       const w=hybrid?.827-.437*v:carrier?.431+.176*v:premium?.571+.033*v:cab?.447+.172*v:compact?.355+.242*v:
        sport?.37-.086*v:hatch?.29+.139*v:sedan?.325+.224*v:.404+.112*v
       const h=hybrid?.207+.397*v:carrier?.521+.293*v:premium?.35+.535*v:sport?.275+.239*v:hatch?.536+.14*v:
        sedan?.32+.364*v:suv?.31+.443*v:.473+.228*v
       return rim(w*(2*u-1),h,d)
      }
      grid(intake,4,1,(u,v)=>g(u,v,.024))
      for(const v of [0,1])grid(trim,4,1,(u,t)=>g(u,.06*t+.94*v,.038))
      grid(alloy,2,1,(u,v)=>g(.429+.142*u,.717+.133*v,.052))
     }
     line(intake,.77,.226,.105,.033,6)
     line(black,.825,.348,.031,.042,6)
    }else{
     line(black,.648,suv?.835:.772,.042,.032)
     line(trim,.624,suv?.855:.792,.017,.045)
     line(black,.278,.516,.186,.024)
     grid(ruby,2,1,(u,v)=>plus(mix(sill(bottom,(u-.5)*.394),roof(top,(u-.5)*.394),estate?.918+.069*v:.119+.047*v),-.018,0,0))
    }
    for(const j of [-1,1]){
     const lamp=(u,v,d)=>{
      const t=(upright&&!rear?.608:ev?.404:.449)+(upright&&!rear?.367:ev?.551:.519)*u
      const h=rear?(suv?.697:.674):upright?.686:compact?.715:suv?.649:ev?.606:.559
      return rim(j*t,h+(ev?.052:.069)*u+(ev?.078:upright?.179:.131)*v,d)
     }
     grid(rear?garnet:pupil,4,1,(u,v)=>lamp(u,v,.025))
     grid(rear?(premium?wing:ruby):daylight,4,1,(u,v)=>lamp(u,.574+(premium?.161:.287)*v,.036))
      grid(rear?ice:projector,2,1,(u,v)=>lamp(.091+.436*u,.107+.331*v,.042))
     grid(indicator,1,1,(u,v)=>lamp(.784+.123*u,.118+.678*v,.049))
     if(premium){
      if(!rear)grid(daylight,1,1,(u,v)=>rim(j*(.849+.043*u),.339+.498*v,.053))
      else{
       grid(ruby,1,1,(u,v)=>rim(j*(.825+.092*u),.727+.145*v,.06))
       grid(blade,1,1,(u,v)=>plus(mix(sill(bottom,j*(.937+.029*u)),roof(top,j*(.937+.029*u)),v*.78),-.061,0,0))
      }
     }
    }
    const y=rear?.612:.415
    line(black,.209,y-.089,.182,.058,1)
    if(hire){
     // The four medallion families already carry decals at distance.
     // Retain their actual plate colour and number in that same draw.
     const p=(a,b)=>[e*(L+.068),-a*e*.152,y+b*.076]
     decal(p(1,-1),p(-1,-1),p(-1,1),p(1,1),2,1,252,126)
    }else{
     line(alloy,.174,y-.073,.147,.068,1)
     line(brake,.129,y-.022,.044,.076,1)
    }
   }
   // Avoid a hollow silhouette through distant glass and preserve the
   // bright roof display at the switch from detailed cabs.
   box(cloth,-.091,0,1.046,1.13,1.321,.194)
   if(cab){
     head=[0,-1]
     box(black,-.329,0,H+.211,1.03,.185,.344)
     for(const s of [-1,1]){
       const pt=(u,v)=>[-.329+u*s*.507,s*.098,H+.21+v*.156]
       decal(pt(1,-1),pt(-1,-1),pt(-1,1),pt(1,1),258,258,252,92)
       numberBox(s,-.329+s*.567,H+.188)
     }
     head=null
   }else if(hire){
     head=[0,-1]
     if(carrier)box(black,-.314,0,H+.04,.262,.464,.087)
     for(const s of [-1,1])numberBox(s,-.314+s*.034,H+(carrier?.154:.085))
     head=null
   }
   if(hire){
     // Carry the front-door disc and the street-hail variant across LODs.
     for(const e of [-1,1]){
       const door=(u,v)=>body(.401-u*.339*e,(plug||hybrid?.654:.691)+.171*v,e,.033)
       decal(door(-1,-1),door(1,-1),door(1,1),door(-1,1),259,1,251,123)
     }
   }
   contact(0,0,L+.41,W+.27,.82)
   return
  }
  // The undertray stops inside the wheel wells. Every arch is an actual
  // opening with the steel lip folded back into a dark liner.
  box(voids,0,0,.271,length-.414,width-.61,.145)
  box(black,0,0,.652,length-1.43,width-.355,.177)
  for(let side of [-1,1]){
   for(let [a,b] of [[-corner,wheels[0]-arch],[wheels[0]+arch,wheels[1]-arch],[wheels[1]+arch,corner]]){
    const point=(u,v)=>{
     const x=lerp(a,b,u)
     return body(x,lerp(.155,shoulder(x),v),side)
    }
    grid(paint,b-a>.8?7:3,9,point)
    grid(black,3,1,(u,v)=>plus(point(u,0),0,-side*.38*v,.015*v))
   }
   for(let cx of wheels){
    const count=deep?9:12
    const lip=(u,r,d)=>archAt(cx,u*PI,r,side,d)
    grid(paint,count,6,(u,v)=>{
     const x=cx-arch*cos(u*PI)
     return body(x,lerp(R+arch*sin(PI*u),shoulder(x),v),side)
    })
    // A few millimetres of folded steel behind the two wheel arch joins.
    // Adjacent patches use different subdivisions over the same crease.
    for(let j of [-1,1]){
     grid(paint,1,6,(u,v)=>{
      const x=cx+j*arch+.056*(u-.5)
      return body(x,lerp(R+.04,shoulder(x),v),side,-.011)
     })
    }
    const cladding=u=>{
     if(!cab)return upright?.055:.038
     const a=PI*u
     return min(.513,.469/max(abs(cos(a)),sin(a),.746*(abs(cos(a))+sin(a))))-arch
    }
    grid(suv?black:paint,count,2,(u,v)=>lip(u,arch+cladding(u)*v,(suv?.037:.022)-.009*v*v))
    if(cab||upright)bead(black,count,u=>lip(u,arch+cladding(u),.026),.011)
    grid(voids,count,1,(u,v)=>lip(u,arch,(suv?.037:.018)-.339*v))
    grid(voids,count,1,(u,v)=>[cx-arch*cos(u*PI),side*(W-.347),lerp(.163,R+arch*sin(u*PI),v)])
    for(let e of [-1,1]){
     grid(voids,1,2,(u,v)=>body(cx+arch*e,lerp(.155,R,v),side,.014-.336*u))
     grid(suv?black:paint,2,2,(u,v)=>body(cx+(arch+cladding(0)*u)*e,lerp(.155,R,v),side,.022-.009*u*u))
    }
   }
   let a=wheels[0]+arch,b=wheels[1]-arch
   if(suv)grid(black,5,2,(u,v)=>body(lerp(a,b,u),.151+(cab?.163+.053*(1-u):.122)*v,side,.019+.018*sin(v*PI)))
   bead(black,5,u=>body(lerp(a,b,u),.161,side,.004),.024)
   if(estate)bead(trim,6,u=>body(lerp(a,b,u),.226,side,suv?.031:.006),.011)
   if(premium){
    bead(trim,5,u=>body(lerp(a,b,u),.427,side,.009),.014)
    grid(black,6,2,(u,v)=>body(lerp(a,b,u),.132+.041*v,side,.048+.042*sin(PI*v)))
    bead(trim,5,u=>body(lerp(a,b,u),.155,side,.093),.009)
   }
   if(cab||compact){
     bead(black,7,u=>body(lerp(a,b,u),cab?.362-.053*u:.284,side,.018),.011)
     for(const [l,r] of [[-corner,wheels[0]-arch],[wheels[1]+arch,corner]])
      grid(black,3,2,(u,v)=>body(lerp(l,r,u),.154+v*(cab?.182:.126),side,.017))
   }
   if(cream)bead(black,6,u=>body(lerp(a,b,u),.45,side,.009),.026)
   // Separate sheet-metal pillars accommodate the upright hatch, long
   // quarterlight of the estate and sloped backlight of the saloon.
   const rear=[backBase,backTop],nose=[frontBase,frontTop]
   const left=[backBase+(cab?.218:estate?.173:hatch?.209:.214),backTop+(cab?.162:.164)]
   const right=[frontBase-.127,frontTop-.096]
   const fin=[-.225,brow-.116],post=[-.111,brow]
   const split=cab?[[-1.132,-.973],[-1.027,-.854]]:carrier?[[-1.287,-1.252],[-1.162,-1.139]]:premium?[[-1.241,-1.218],[-1.073,-1.067]]:[[-1.141,-1.079],[-1.036,-.991]]
   const panels=[[rear,left,paint],...(estate?[[left,split[0],glass],[split[0],split[1],black],[split[1],fin,glass]]:[[left,fin,glass]]),[fin,post,black],[post,right,glass],[right,nose,paint]]
   for(let [a,b,m] of panels){
    const p=(u,v,d=0)=>cabin(lerp(a[0],b[0],u),lerp(a[1],b[1],u),v,side,d)
    grid(m,m===glass?5:2,4,(u,v)=>p(u,v,m===glass?-.008:0),side>0)
    if(m===glass)for(let edge of [0,1]){
     bead(black,4,v=>p(edge,v,.002),.016)
     bead(black,6,u=>p(u,edge,edge?.009:.002),edge?.023:.019)
     if((estate&&!cab)||(!hatch&&edge===0))bead(trim,6,u=>p(u,edge,edge?.033:.022),.008)
    }
   }
   if(cab||compact){
     const a=left[0],b=split[0][0]
     grid(black,5,2,(u,v)=>cabin(lerp(a,b,u),lerp(left[1],split[0][1],u),v*(cab?.179:.223)*(1-u),side,.015))
     bead(black,5,u=>cabin(lerp(a,b,u),lerp(left[1],split[0][1],u),(cab?.165:.21)*(1-u),side,.016),.012)
   }
   bead(paint,11,u=>plus(crown(lerp(backTop,frontTop,u),side),0,side*.009,.027),.037,6)
   if(estate&&!carrier){
    const rack=u=>{
     const x=lerp(backTop+.124,frontTop-.169,u)
     return [x,side*(W-.304),rail(x)+.063+.025*sin(PI*u)]
    }
    bead(cab?black:trim,10,rack,.019,5)
    for(let f of [0,.491,1])strut(black,plus(rack(f),0,0,-.094),rack(f),.024)
   }
   const rearSeam=wheels[0]+.209
   for(let x of [rearSeam,-.158,frontBase-.014]){
    const low=x<-.5?.693:.185
    bead(black,9,u=>{
     const q=x+(x<-.5?.131:-.055)*(1-u)
     return body(q,lerp(low,shoulder(x),u),side,.004)
    },.005,3)
   }
   if(!deep){
    bead(black,5,u=>body(lerp(rearSeam+.131,wheels[0]+arch+.024,u),lerp(.693,.531,u),side,.006),.0046,3)
    bead(black,3,u=>body(wheels[0]+arch+.024,lerp(.531,.201,u),side,.022),.0046,3)
    // The flush fuel flap follows the curvature of the rear quarter.
    if(side<0&&!ev&&!cab){
     const centre=carrier?-1.769:hybrid?-1.663:-corner+.504
     const radius=hybrid?.063:.077
     bead(black,14,u=>body(centre+radius*cos(u*tau),(suv?.936:hybrid?.823:.845)+radius*sin(u*tau),side,.007),.0043,3)
    }
   }
   for(let x of [carrier?-.322:rearSeam+.203,.012]){
    const z=shoulder(x)-.099,[,y]=body(x,z,side)
    ellipsoid(black,x,y+side*.011,z,.096,ev?.011:.019,ev?.019:.026,7)
    if(!ev)ellipsoid(cream?black:upright?trim:paint,x,y+side*.029,z,.093,.021,.019,7)
   }
   const pm=plus(sill(frontBase-.187,side),-.033,side*.138,.081)
   strut(black,sill(frontBase-.145,side),pm,.038)
   ellipsoid(black,...pm,.114,.123,.066)
   ellipsoid(cream||cab?black:paint,...plus(pm,.016,0,.018),.105,.128,.06)
   ellipsoid(alloy,...plus(pm,-.084,0,.008),.025,.105,.047)
   if(!deep)bead(indicator,4,u=>plus(pm,.115-.035*u,side*(.019+.086*u),.006),.008)
  }
  // Each end meets the side at x = ±corner. The windscreen and rear
  // glass continue the camber of the roof and hood across both edges.
  const rim=(e,t,z,d=0)=>{
   const v=t*t,turn=v*(.208+v*(.216+.576*v*v*v))
   // A broad liftgate rolls progressively under the backlight. The
   // saloon's hard trunk lip would fold facade reflections back on
   // themselves in the middle of this tall, nearly upright panel.
   const bevel=(premium&&e<0?.319*max(0,z-.748)**2:max(0,z-(e<0?.849:.643))*.443)+max(0,.246-z)*.274
   return [e*(L-rounded*turn+d-(1-v)*bevel),t*waist(e*corner,z),z]
  }
  const roof=(x,t)=>plus(crown(x,t),0,0,camber*(1-t*t))
  grid(paint,8,10,(u,v)=>roof(lerp(backTop,frontTop,u),2*v-1))
  if(sport||tag===8){
   const panel=(u,v)=>plus(roof(lerp(backTop+.196,frontTop-.173,u),1.55*v-.775),0,0,.008)
   grid(pupil,8,8,panel)
   for(let a of [0,1]){
    bead(black,9,u=>panel(u,a),.012)
    bead(black,9,v=>panel(a,v),.012)
   }
  }
  if(estate||hatch){
   // Swept upper hatch lip and a recessed third brake light.
   const over=(t,v)=>plus(roof(backTop,t),-(cab?.213:.148)*v,0,.014-.016*v)
   grid(paint,10,1,(u,v)=>over(2*u-1,v))
   bead(black,10,t=>over(2*t-1,1),cab?.043:.026)
   if(cab)grid(black,10,1,(u,v)=>plus(over(2*u-1,v),0,0,-.045))
   bead(ruby,5,t=>plus(over(.59*t-.295,1),-.027,0,-.009),.014)
  }
  if(!estate)box(paint,backTop+.24,0,H+.018,.088,.038,.054,-.028)
  for(let e of [-1,1]){
   const back=e<0,bot=back?backBase:frontBase,top=back?backTop:frontTop
   const pane=(t,v)=>{
    const a=plus(sill(bot,t),e*(premium&&back?.144:.091)*(1-t*t),0,.029*(1-t*t))
    return plus(mix(a,roof(top,t),v),e*.047*sin(PI*v)*(1-t*t),t*.033*sin(PI*v),.022*sin(PI*v)*(2-t*t))
   }
   grid(glass,4,10,(u,v)=>pane(v*2-1,u),e>0)
   for(let j of [-1,1]){
    bead(black,6,u=>pane(j,u),.041)
    bead(paint,6,u=>plus(pane(j,u),e*.018,j*.017,.015),.04,5)
    bead(black,10,u=>pane(u*2-1,(j+1)*.5),.024)
   }
   if(!back){
    // Mirror and camera pod at the top of the actual curved windscreen.
    // A single rolled housing picks up the windshield's shaded header.
    const mount=plus(pane(0,.875),-.014,0,-.011)
    const centre=plus(mount,-.107,.007,-.047)
    strut(black,mount,centre,.016)
    grid(black,3,deep?6:8,(u,v)=>{
     const t=tau*v+PI/8,h=cos(t),w=sin(t)
     const radius=u===1||u===0?.01:u>.5?.86:1.
     return plus(centre,(u===0||u===1?.03:.025)*Math.sign(u-.5),
       radius*.121*w*(1+.51*h*h),radius*.039*h*(1+.61*w*w))
    },false,true)
    grid(voids,2,2,(u,v)=>plus(pane((v-.5)*(.196+.151*u),.836+.141*u),-.014,0,-.011))
    for(let j of [-1,1]){
     const wiper=u=>plus(pane(.856*u+(j<0?-.907:.025),.066+.021*u),.013,0,.012)
     bead(black,6,wiper,.009)
     strut(black,pane(j*.45,0),wiper(.69),.009)
    }
    const tab=(u,v)=>plus(pane(.726+.135*u,.12+.081*v),.004,0,.006)
    decal(tab(0,0),tab(1,0),tab(1,1),tab(0,1),514,803,224,159)
   }else{
    if(!estate&&!hatch){
     // Saloon high-mounted stop lamp behind the rear glass. Wagons
     // already have a single LED bar recessed below the roof spoiler.
     grid(ruby,5,1,(u,v)=>plus(pane((u-.5)*.341,.126+.064*v),.016,0,-.006))
     grid(black,5,1,(u,v)=>plus(pane((u-.5)*.41,.068+.159*v),.042,0,-.016))
    }
    if(!deep)for(let j=1;j<7;j++)bead(brake,6,u=>pane(u*1.856-.928,j*.134),.002,3)
    if(estate||hatch)bead(black,6,u=>plus(pane(u*.908-.471,.111+.062*u),-.017,0,0),.011)
   }
   const endHeight=t=>shoulder(e*corner)+(back?.013:upright?-.031:-.037)*(1-t*t)
   const lid=(u,t)=>{
    const x=lerp(bot,e*corner,u),k=1-t*t
    const control=lerp(shoulder(bot),shoulder(e*corner),u)
    const profile=shoulder(x)-control
    const p=mix(pane(t,0),rim(e,t,endHeight(t)),u)
    p[1]=t*waist(x,shoulder(x)+(endHeight(t)-shoulder(e*corner))*u)
    p[2]+=profile+(back?premium?.004:.023:.038)*sin(PI*u)*k
    if(!back)p[2]+=(cab?.054:upright?.052:sport?.034:.027)*sin(PI*u)*Math.exp(-((abs(t)-.491-.188*u)**2)*73)
    return p
   }
   grid(paint,back?4:7,20,(u,v)=>lid(u,v*2-1))
   for(let j of [-1,1])bead(black,6,u=>plus(lid(u,j*.934),0,0,.003),.004,3)
   const facade=(t,z,d=0)=>{
    const crease=hybrid&&!back?0:.023*max(0,1-abs(z-.391)*13)
    const indent=back?(cab?.061:suv?.044:.028)*max(0,1-abs(t)*1.7)*max(0,1-abs(z-.61)*4.8):0
    const shelf=back&&!premium?(cab?.037:estate?.029:.026)*max(0,1-abs(z-(suv?.868:.785))*9):0
    return rim(e,t,z,d+crease*(1-t*t)-indent+shelf*(1-t*t))
   }
   grid(paint,20,premium&&back?14:10,(u,v)=>{
     // Keep the short return into the window seal near its real edge.
     const t=premium&&back&&v<1?v+.158*max(0,v-.65):v
     return facade(2*u-1,lerp(.155,endHeight(2*u-1),t))
   })
   grid(black,20,cab||compact||back&&suv?2:1,(u,v)=>{
    const t=u*2-1,belt=back&&cab?.249:back&&suv?.181:back&&estate?.118:.062
    if(!cab&&!compact)return facade(t*.994,.155+belt*v,.018)
    // Continue the wheel arch guard around the bumper corner.
    const sweep=t**6,y=.155+lerp(belt,cab?.181:.125,sweep)*v
    return plus(facade(t,y,.018*(1-sweep)),0,.017*t*sweep,0)
   })
   if(!hybrid||back)bead(cream?black:paint,15,t=>facade(t*1.864-.932,.391,.004),cream?.039:.024)
   if(!back){
    // Horizontal cooling slots below the number plate and a separate
    // grille surround. Parked cars have unlit dual projection lenses.
    const inlet=(u,v,d=.015)=>facade((u*2-1)*(.794+.047*v),.216+.134*v,d)
    if(!hybrid){
      grid(intake,12,2,(u,v)=>inlet(u,v))
      for(let v of [.296,.648])bead(black,10,u=>inlet(u,v,.025),.009)
    }
    // Blank nose on the EV, with a split chrome emblem and slim optics.
    if(hybrid){
      // A low hybrid saloon. Upper vee on the hood edge, broad lower
      // cooling opening, swept headlamps and painted corner air guides.
      const vent=(u,v,d=.026)=>{
        const x=2*u-1
        return facade(x*(.838-.417*v+.035*sin(PI*v)),.21+.396*v+.016*x*x,d)
      }
      grid(voids,16,5,(u,v)=>vent(u,v))
      for(let i=0;i<=8;i++){
        const v=i/8
        bead(i===0||i===8?brake:black,12,u=>vent(u,v,.038),i===0?.016:.009)
        if(!deep&&i>0&&i<8)bead(brake,10,u=>vent(u,v+.012,.045),.003)
      }
      for(const s of [-1,1]){
        const wing=(u,v,d)=>facade(s*(.035+.545*u),.568+.072*u+(.089-.037*u)*v,d)
        grid(black,6,2,(u,v)=>wing(u,v,.036))
        bead(trim,9,u=>wing(u,.978,.049),.011)
        bead(paint,7,v=>vent(s<0?0:1,v,.046),.023)
        const scoop=(u,v,d=.024)=>facade(s*(.68+.187*u+.093*v),.249+.285*v+.021*u,d)
        grid(black,5,2,(u,v)=>scoop(u,v))
        for(let i=0;i<3;i++)bead(brake,4,u=>scoop(.056+.87*u,.205+.195*i,.038),.007)
        bead(trim,5,v=>scoop(.967,v,.038),.007)
      }
      const badge=(u,v,d)=>facade(.102*cos(tau*u)*v,.638+.061*sin(tau*u)*v,d)
      grid(pupil,14,1,(u,v)=>badge(u,.034+.966*v,.051))
      bead(trim,16,u=>badge(u,1,.059),.009)
      bead(alloy,12,u=>facade(.029*cos(tau*u),.638+.051*sin(tau*u),.066),.006)
      bead(alloy,12,u=>facade(.081*cos(tau*u),.666+.015*sin(tau*u),.066),.006)
    }else if(ev){
     for(const s of [-1,1])bead(trim,4,u=>facade(s*(.054-.047*u),.682-.061*u,.019),.009)
     bead(black,14,u=>facade(1.314*u-.657,.711+.013*(2*u-1)**2,.011),.005)
    }else{
    // One-piece surround on the estate. Keep the two shorter radiator
    // grilles on the saloon and compact hatch above the impact strip.
    const grille=(u,v,d=.014)=>{
      const w=carrier?.431+.176*v:premium?.588+.024*v:cab?.412+.183*min(1,2.3*v)-.223*max(0,v-.43):compact?.361+.241*v:
        sport?.391-.112*v:hatch?.282+.148*v:sedan?.31+.245*min(1,1.7*v):.407+.098*v
      const z=carrier?.521+.293*v:premium?.354+.542*v:cab?.307+.446*v:compact?.306+.446*v:estate?.232+.514*v:
        sport?.249+.27*v:hatch?.531+.144*v:sedan?.323+.365*v:.474+.226*v
      return facade((u*2-1)*w,z+(cab?.042:carrier?.036:compact?.048:0)*abs(2*u-1)*v,d)
    }
    grid(intake,12,3,(u,v)=>grille(u,v))
    if(!deep&&premium)for(let j=-5;j<=5;j++)bead(black,5,v=>grille(.5+.083*j,v,.022),.009)
    const slats=cab?5:premium?6:compact||carrier?4:estate?8:4
    for(let i=1;i<=slats;i++)bead(premium&&i%2?alloy:black,7,u=>grille(u,i/(slats+1),.026),premium?.018:.009)
    if(carrier){
      for(let j of [-1,1]){
        bead(trim,6,u=>grille(.5+j*(.083+.411*u),.566+.108*u,.043),.012)
        const fog=(u,v,d)=>facade(j*(.623+.213*u+.067*v),.361+.051*u+.171*v,d)
        grid(black,5,2,(u,v)=>fog(u,v,.035))
        bead(alloy,5,u=>fog(.107+.761*u,.703,.054),.012)
        bead(ice,3,u=>fog(.184+.497*u,.365,.051),.015)
      }
    }
    for(let k of [0,1]){
     bead(cream||cab?black:trim,8,u=>grille(u,k,.024),upright?.021:.011)
     bead(cream||cab?black:trim,cab?7:4,v=>grille(k,v,.027),upright?.021:cab?.017:compact?.031:.011)
    }
    if(estate&&!suv){
     for(let j of [-1.5,-.5,.5,1.5])bead(trim,12,u=>facade(j*.077+.052*cos(tau*u),.619+.044*sin(tau*u),.041),.007)
    }else{
      const h=cab?.737:carrier?.689:premium?.629:compact?.59:sport?.592:.644
     const badge=(u,d,v=1)=>facade((cab?.096:upright?.115:.076)*cos(tau*u)*v,h+.058*sin(tau*u)*v,d)
     grid(black,12,1,(u,v)=>badge(u,.048,v))
     bead(trim,15,t=>badge(t,.054),.008)
     if(cab||sedan){
       bead(alloy,11,t=>facade(.026*cos(tau*t),h+.051*sin(tau*t),.061),.006)
       bead(alloy,11,t=>facade(.067*cos(tau*t),h+.023+.013*sin(tau*t),.061),.006)
     }else if(upright){
       bead(trim,4,t=>facade((t-.5)*.182,h,.062),.014)
       bead(trim,3,t=>facade((t-.5)*.079,h+.016-.036*t,.062),.021)
     }else bead(trim,3,t=>facade(.115*t-.058,h-.011,.062),.008)
    }
    }
    if(cab||sedan&&!hybrid||compact){
     const wedge=(t,v)=>facade(t,(cab?.728:compact?.676:.631)+(cab?.101:.084)*abs(t)+.033*v,.034)
     for(const a of [-1,1]){
      grid(black,6,1,(u,v)=>wedge(a*(.032+.462*u),v))
      bead(cab?black:trim,6,u=>wedge(a*(.041+.457*u),1),.012)
     }
    }
    for(let j of [-1,1]){
     const light=(u,v,d=.016)=>facade(j*lerp(carrier?.559+.054*v:premium?.633+.017*v:cab?.488+.022*v:compact?.558+.046*v:ev?.492+.131*v:.476+.044*v,.959+.016*v,u),
       hybrid?.564+.087*u+(.112+.037*u)*v:carrier?.651+.064*u+(.184-.034*u)*v:premium?.663+.018*u+(.227-.041*u)*v:cab?.686+.046*u+(.102+.058*u)*v:compact?.637+.146*u+(.144-.057*u)*v:hatch?.493+.038*u+(.194-.026*u)*v:ev?.587+.082*u+(.115-.039*u)*v:sport?.539+.079*u+(.143-.051*u)*v:.5+.087*u+(.177-.047*u)*v,d)
     grid(pupil,8,3,(u,v)=>light(u,v))
     for(let k of [0,1]){
      bead(black,6,u=>light(u,k,.026),.008)
      bead(black,2,v=>light(k,v,.026),.007)
     }
     if(ev)for(let i=0;i<5;i++){
      grid(i===1||i===2?ice:alloy,2,1,(u,v)=>light(.097+.152*i+.119*u,.39+.362*v,.033))
     }
     for(let f of ev?[]:hatch?[.419]:cab?[.391]:upright?[.218,.626]:[.24,.651]){
      const lamp=(u,v,d)=>light(f+(hatch?.195:cab?.192:.139)*cos(tau*u)*v,.499+.354*sin(tau*u)*v,d)
      grid(alloy,10,2,(u,v)=>lamp(u,.345+.655*v,.024+.022*v))
      grid(projector,9,1,(u,v)=>lamp(u,.006+.428*v,.043-.009*v))
      if(!deep){
       bead(ice,9,u=>lamp(u,.464,.043),.004)
       bead(ice,3,u=>lamp(.129+u*.138,.262,.046),.005)
      }
     }
     bead(daylight,7,u=>light(.05+.832*u,ev?.168:cab?.827:carrier?.846:compact?.815-.746*u:sport?.78-.658*u:.094,.038),.01)
     if(cab){
      bead(ice,3,t=>light(.193-.137*t,.74-.604*t,.039),.009)
      for(let l=0;l<3;l++)grid(l===2?daylight:ice,2,1,(u,v)=>light(.634+.079*l+.056*u,.211+.439*v,.042))
      bead(black,6,u=>light(.01+.941*u,.041,.039),.014)
     }
     if(!deep){
      bead(trim,8,u=>light(.037+.919*u,.965,.038),.009)
      if(!upright&&!ev)bead(daylight,4,u=>light(.866+.013*u,.098+.734*u,.038),.009)
       if(!suv&&!sport&&!hybrid){
       const fog=(u,v,d=.021)=>facade(j*(.573+.253*u+.049*v),.245+.113*v+.024*u,d)
       grid(intake,5,2,(u,v)=>fog(u,v))
       bead(cream?black:trim,6,u=>fog(u,.112,.037),.011)
       bead(ice,4,u=>fog(.362+.447*u,.55,.038),.014)
      }
     }
     if(suv||sport||hybrid){
      const end=light(1,.5,.031),sweep=(u,v)=>body(corner-.247*u,end[2]+.077*u+(.084-.069*u)*(v-.5),j,.018)
      grid(pupil,4,2,sweep)
      grid(pupil,1,2,(u,v)=>mix(light(1,v,.026),sweep(0,v),u))
      bead(indicator,5,u=>sweep(u,.39),.014)
      if(!upright&&!ev){
       const duct=(u,v,d=.026)=>facade(j*((cab?.667:.591)+.193*u+(cab?.12:.066)*v),.281+(cab?.306:.2)*v+.034*u,d)
       grid(black,4,2,(u,v)=>duct(u,v))
       bead(trim,5,u=>duct(u,.079,.034),.011)
       bead(ice,4,u=>duct(.22+.65*u,cab?.354:.61,.035),.018)
       if(cab)bead(black,5,v=>duct(.074,v,.034),.025)
      }
     }
     if(premium){
      const bar=v=>facade(j*(.874+.029*v),.331+.524*v,.047)
      bead(black,8,bar,.041,5)
      for(const offset of [-.018,.006])grid(daylight,1,6,(u,v)=>plus(bar(v),.042,j*(offset+.012*u),0))
      for(let n=0;n<3;n++)grid(n===2?alloy:pupil,3,1,(u,v)=>facade(j*(.698+.12*u),.401+n*.081+.066*v,.039))
     }
     bead(indicator,3,v=>light(.94,.18+.609*v,.031),hatch?.028:.016)
     if(!hybrid)grid(alloy,4,1,(u,v)=>inlet((1+j*(.692+.211*u))*.5,.244+.476*v,.027))
    }
   }else{
    // Recessed license pocket, weather seal and rubber scuff strip
     // on larger rear hatches. Metallic rub strips pick up the sky.
     if(estate||hatch){
      const rebate=(u,v)=>facade((u-.5)*(.56+.12*v),.514+.209*v,.024)
      grid(brake,7,2,rebate)
      for(const side of [0,1]){
       bead(black,7,u=>rebate(u,side),.006)
       bead(black,3,v=>rebate(side,v),.006)
       const edge=(side-.5)*1.35
       bead(black,8,v=>facade(edge*(.88+.14*v),.452+(suv?.363:.483)*v,.012),.0042,4)
      }
      bead(black,10,u=>facade((u-.5)*1.37,.452,.017),.015)
      bead(trim,10,u=>facade((u-.5)*1.35,.46,.027),.005)
     }
     if(ev){
      const strip=u=>facade(.96*u-.48,.797+.011*(2*u-1)**2,.024)
      bead(garnet,12,strip,.041)
      bead(ruby,12,u=>plus(strip(u),-.037,0,.006),.009)
     }
     // Rear garnish and an actual break below the glass instead of a
     // generic saloon tail lamp on every crossover and full-size SUV.
     if(suv){
       const width=premium?.685:carrier?.507:compact?.438:.603
       const lip=(u,v,d)=>facade((u-.5)*2*width,(upright?.867:cab?.833:.802)+.031*v+(premium?.009:.046)*abs(2*u-1),d)
       grid(black,14,1,(u,v)=>lip(u,v,.035))
       bead(premium?trim:alloy,14,u=>lip(u,.841,.046),premium?.015:.012)
       if(premium){
        const rail=(u,v)=>facade(.767*(2*u-1),.333+.017*v,.037)
        grid(trim,10,1,rail)
        for(const side of [-1,1]){
         // A pair of broad, rolled trapezoidal outlets sit flush in
         // the valance, with dark recesses and metal lips.
         const outlet=(u,v,d)=>facade(side*(.544+.028*v+u*(.216+.046*v)),.197+.086*v,d)
         grid(cut,4,1,(u,v)=>outlet(u,v,.037))
         grid(voids,4,1,(u,v)=>outlet(.051+.898*u,.129+.742*v,.045))
         grid(spinel,2,1,(u,v)=>outlet(.484+.031*u,.123+.754*v,.052))
        }
       }
       for(let j of [-1,1])bead(black,5,v=>facade((.806-.125*v)*j,lerp(endHeight(.806),upright?.889:cab?.939:.868,v),.012),.004)
       if(upright||compact){
         const y=.876
         for(let t of [-1,1])bead(trim,3,v=>facade(.084*(v-.5),y+t*.012,.076),.006)
       }
       if(cab||compact){
         const apron=(u,v)=>facade((u*2-1)*(.588+.067*v),.17+.087*v,.032)
         grid(brake,12,2,apron)
         bead(trim,12,u=>apron(u,.868),.009)
         for(let j of [-1,1])bead(garnet,5,v=>facade(j*(.756+.058*v),.236+.133*v,.038),.017)
       }
     }
     const badge=u=>facade((suv?.084:.064)*cos(tau*u),(suv?.876:.812)+.049*sin(tau*u),suv?.066:.035)
    if(suv)grid(pupil,12,1,(u,v)=>facade(.086*cos(tau*u)*v,.876+.051*sin(tau*u)*v,.06))
    for(let x of ev?[]:estate&&!suv?[-1.5,-.5,.5,1.5]:[0]){
     bead(trim,10,u=>plus(badge(u),0,x*.076,0),.006)
    }
    bead(black,8,u=>facade(.628*u-.314,.746,.035),.014)
    if(cab||hybrid){
     const h=hybrid?.812:.876
     bead(trim,10,u=>facade(.023*cos(tau*u),h+.042*sin(tau*u),.072),.005)
     bead(trim,10,u=>facade(.063*cos(tau*u),h+.021+.015*sin(tau*u),.074),.005)
    }
    if(!deep){
     bead(black,11,u=>facade((2*u-1)*.576,.506,.012),.005,3)
     if(estate)bead(trim,12,u=>facade((2*u-1)*.789,.474,.014),.009)
    }
    for(let j of [-1,1]){
     const light=(u,v,d=.029)=>{
       const edge=hatch?.63-.109*v:ev?.39:premium?.682-.163*v:carrier?.613-.123*v:cab?.53-.145*v:
          compact?.553-.12*v:tour?.376:sedan?.447-.126*v:.394
       const y=ev?.741-.049*u+(.092+.061*u)*v:premium?.734-.067*u+(.123+.137*u)*v:
         carrier?.688+.077*u+(.136+.102*u)*v:
         cab?.731+.062*u+(.119+.086*u)*v:compact?.718-.032*u+(.121+.118*u)*v:
         hatch?.689+.119*u+(.144+.087*u)*v:tour?.719+.021*u+(.128+.03*u)*v:
         hybrid?.687+.025*u+(.077+.133*u)*v:sport?.69-.01*u+(.118+.074*u)*v:.634+.061*u+(.101+.073*u)*v
       return facade(j*lerp(edge,premium?.892:.996,u),y,d)
     }
     grid(premium?garnet:stopLens,8,2,(u,v)=>light(u,v))
      for(let a of [0,1]){
       bead(black,7,u=>light(u,a,.036),.006)
       bead(black,4,v=>light(a,v,.036),.006)
      }
      bead(trim,7,u=>light(u,.95,.039),.004)
     grid(ice,4,1,(u,v)=>light(.11+.364*u,.426+.153*v,.042))
     grid(indicator,4,1,(u,v)=>light(.501+.41*u,.397+.192*v,.044))
     for(let f of ev?[.808]:cab||compact?[.162,.848]:[.203,.784])
      bead(premium?wing:ruby,8,u=>light(u,f,.048),ev||upright?.011:.014)
     if(cab||compact||sedan)bead(ruby,4,u=>light(.906-.078*u,.84-.644*u,.048),.012)
     if(!deep&&!premium){
       bead(ruby,5,v=>light(.061,.186+.604*v,.047),.013)
       for(let i=0;i<7;i++)bead(garnet,2,v=>light(.681+.039*i,.286+.429*v,.049),.003)
     }
     if(premium){
      // Follow the actual liftgate, shoulder and glass in three sections.
      // Separate the narrow light pipes from their smoked outer housing.
      const edge=(u,v,d)=>{
       const t=j*(.896+.096*u),y=endHeight(t)
       if(v<.375)return facade(t,lerp(.649,y-.15,v/.375),d+.054)
       if(v>=.625)return plus(pane(t,.084+(v-.625)*1.841),-.054-d,0,.002)
       const a=facade(t,y-.15,d+.054),b=facade(t,y,d+.069)
       const c=plus(pane(t,.084),-.054-d,0,.002),w=(v-.375)*4
       return mix(mix(a,b,w),mix(b,c,w),w)
      }
      grid(black,2,8,(u,v)=>edge(u,v,0))
      grid(garnet,1,8,(u,v)=>edge(.083+.815*u,v,.007))
      for(const from of [.227,.582])grid(blade,1,8,(u,v)=>edge(from+.169*u,v,.014))
      // Both horizontal returns end before the vertical housing.
      // No emitter on the smoked trim in the swept-window package.
      for(const start of [.024,.914])grid(wing,1,1,(u,v)=>light(start+.062*u,.197+.59*v,.051))
     }else if(carrier){
      grid(ruby,1,2,(u,v)=>light(.879+.084*u,.196+.587*v,.05))
     }
     const tail=(u,v)=>body(-corner+(cab?.461:premium?.186:carrier?.242:hybrid?.265:.355)*u,(cab?.79:premium?.667:carrier?.765:hatch?.806:.689)+(upright?.118:.127)*u+(ev?.155-.127*u:premium?.26-.119*u:carrier?.238-.115*u:.218-.158*u)*v,j,.015)
     grid(garnet,5,3,tail)
     bead(premium?stopLens:ruby,6,u=>plus(tail(u,.217),0,j*.011,0),premium?.011:.014)
     bead(indicator,5,u=>plus(tail(.08+.661*u,.59),0,j*.006,0),.012)
     grid(garnet,1,3,(u,v)=>mix(light(1,v),tail(0,v),u))
     bead(garnet,4,u=>facade(j*((premium?.712:.556)+.204*u),premium?.433:.291,.036),.014)
     if(!estate&&!hatch)bead(black,5,u=>facade(j*(.63-.073*u),.655-.152*u,.012),.005)
    }
    for(let q of ev||premium||carrier?[]:cab||sport?[-.548,.548]:estate?[.382,.477]:[.393]){
     const pipe=u=>[.159+.036*sin(tau*u),q+.037*cos(tau*u)]
     bead(alloy,10,u=>{const [z,y]=pipe(u);return [-L-.017,y,z]},.006)
     grid(brake,8,1,(u,v)=>{const [z,y]=pipe(u);return [-L-.017+.277*v,y,z]})
     box(voids,-L+.083,q,.157,.135,.052,.058)
    }
   }
   const z=back?.621:.427
   const recess=back?(cab?.031:suv?.026:.017):0
   box(black,e*(L+.029-recess),0,z,.046,.337,.184)
   const p=(a,b)=>[e*(L+.056-recess),-a*e*.152,z+b*.076]
   decal(p(1,-1),p(-1,-1),p(-1,1),p(1,1),2,1,252,126)
  }
  // Cabin silhouettes remain visible through the front-facing glass.
  const dash=shoulder(frontBase)-.076
  box(cloth,frontBase-.189,0,dash-.031,.381,1.471,.161)
  box(black,frontBase-.381,0,dash-.135,.093,1.373,.237)
  box(pupil,frontBase-.445,-.023,dash+.036,.042,.269,.148,.012)
  ellipsoid(black,frontBase-.283,.356,dash+.016,.175,.216,.097)
  strut(alloy,[frontBase-.433,-.613,dash-.054],[frontBase-.433,.133,dash-.054],.009)
  box(black,backBase+.138,0,.911,.297,1.337,.12)
  box(black,-.043,0,.571,.871,.19,.174)
  box(cloth,-.063,0,.728,.33,.162,.082)
  // The leading roof bow is lower than the crown on the fastback
  // and EV. Allow for the headliner, hair, steering and head movement.
  // Recede the seat and lower the column together to keep a clear view.
  const seatX=sport?-.061:sedan?-.023:.008
  const sightline=min(1.196+(H-1.44)*.465,rail(frontTop)+camber*.69-.197)
  const hubHeight=min(.911+(H-1.44)*.24,sightline-.257)
  // A shaded headliner and padded door tops stop the body colour from
  // showing through the far windows when viewed across the cabin.
  grid(cloth,4,4,(u,v)=>plus(roof(lerp(backTop+.088,frontTop-.093,u),1.932*v-.966),0,0,-.047))
  for(let side of [-1,1]){
   const inner=(u,v)=>{
    const x=lerp(backBase+.039,frontBase-.04,u)
    return [x,side*(W-.106-.077*v),shoulder(x)-.416+.418*v]
   }
   grid(cloth,6,2,inner)
   bead(black,7,u=>inner(u,1),.034,4)
   for(const x of [hatch?-.822:sedan?-.831:-.984,side>0?seatX-.193:-.118]){
    const y=side*.348,occupied=side>0&&x>-.4
    // The driver's back and head restraint follow the seated sightline.
    // Otherwise the sport and low-roof EV shells cut into the shoulders.
    const ht=occupied?sightline-.071:suv?1.203:hatch?1.13:1.101
    const rake=occupied?.032:.124,post=x-rake
    const back=(a,t)=>[x-rake*t+.081*cos(a),y+(.231-.043*t)*sin(a),.537+(ht-.641)*t-.035*(1+sin(a)**2)*t*t]
    grid(cloth,8,x>-.4?2:1,(u,v)=>back(u*tau,v))
    grid(cloth,8,1,(u,v)=>mix(back(u*tau,1),[post,y,ht-.119],v))
    headrest(post-.007,y,ht+.024)
    if(!deep){
     if(x>-.4)box(cloth,occupied?seatX+.086:x+.173,y,.566,.467,.438,.132)
     for(let shift of [-.073,.073])strut(alloy,[post+.005,y+shift,ht-.208],[post-.016,y+shift,ht-.058],.009)
    }
   }
  }
  driver(seatX,.342,sightline,.389,hubHeight)
  if(hire&&!deep)driver(hybrid?-.887:-.956,-.328,hybrid?1.119:plug?1.166:1.266,0,0,0,true)
  strut(black,[frontBase-.209,.342,.779],[.389,.342,hubHeight],.042)
  for(let cx of wheels)for(let side of [-1,1]){
   pivot=[R-.145,-cx]
   const count=k.eco?16:20
   const hub=(a,r,b)=>[cx+R*r*cos(a),side*(wheelSide+b),R*(1+r*sin(a))]
   const dressed=premium||cab||carrier||hybrid
   const lip=premium?.682:hybrid?.616:.637,throat=lip-.063
   const tread=[[lip-.017,-.086],[.953,-.092],[1,-.064],[1,.067],[.969,.089],[.824,.107],[lip-.015,.085]]
   grid(rubber,6,count,(v,u)=>hub(u*tau,...tread[Math.round(v*6)]),true,true)
   grid(voids,1,count,(v,u)=>hub(u*tau,lip-.019,.077-.171*v),true,true)
   grid(voids,1,deep?10:12,(v,u)=>hub(u*tau,.04+(lip-.059)*v,.009),true,true)
   grid(brake,1,14,(v,u)=>hub(u*tau,.204+.289*v,.031),true,true)
   // Roll the machined lip as part of the disc. A separate trim tube
   // had fewer angular samples than the dish, leaving little facets and
   // daylight between the two rings when viewed from a low camera.
   const profile=deep?[[throat-.002,.082],[lip+.007,.094]]:
     [[throat-.002,.082],[lip-.006,.101],[lip+.009,.082]]
   grid(dressed?cut:alloy,profile.length-1,deep?24:32,
     (v,u)=>hub(u*tau,...profile[Math.round(v*(profile.length-1))]),true,true)
   grid(dressed?cut:alloy,1,deep?10:12,(v,u)=>hub(u*tau,.006+.223*v,.108-.011*v),true,true)
   grid(black,1,deep?12:16,(v,u)=>hub(u*tau,.001+.112*v,.114),true,true)
   grid(trim,1,deep?12:16,(v,u)=>hub(u*tau,.105+.021*v,.118-.006*v),true,true)
   const spokes=ev?8:premium?6:dressed?5:suv?7:hatch?6:5
   for(let i=0;i<spokes;i++){
    const a=tau*(i+.13+tag*.372)/spokes
    if(premium||cab){
     // Six polished Y-spokes for the full-size SUV. The five crossover
     // forks open further at the rim with a satin pocket between them.
     for(let side of [-1,1]){
      const fork=(u,v,h=0)=>{
       const spread=premium?.066+.128*u*u:.089+.251*u*u
       const width=premium?.239-.125*u:.318-.164*u
       return hub(a+side*(spread+width*(v-.5)),lerp(.204,throat+.026,u),.098+.016*sin(PI*u)-.009*u-h)
      }
      grid(cut,3,1,(u,v)=>fork(u,v))
      grid(spinel,2,1,(u,v)=>fork(u,-.17*v,.033*v))
      grid(alloy,1,1,(u,v)=>fork(u,1+.08*v,.019*v))
     }
    }else if(hybrid||carrier){
     // A shallow moulded plate with swept, recessed cooling slots on
     // the sedan. The accessible van uses broad, straight silver paddles.
     const panel=(u,v,h=0)=>{
       const arc=hybrid?-.258*u*u:0
       const width=hybrid?1.19-.512*u:1.07-.69*u
       return hub(a+arc+(v-.5)*width,lerp(.201,throat+.041,u),.098+.014*sin(PI*u)-.008*u-h)
     }
     grid(cut,3,2,(u,v)=>panel(u,v))
     for(const edge of [0,1])grid(spinel,2,1,(u,v)=>panel(u,edge+(edge-.5)*v*.142,v*.037))
     if(hybrid)grid(spinel,2,1,(u,v)=>panel(.237+.76*u,.141+.184*u*v,-.003))
     else grid(alloy,2,1,(u,v)=>panel(.187+.78*u,.302+.396*v,-.003))
    }else for(let half of !ev&&(tour||sport||tag===8)?[-1,1]:[0]){
     const spoke=(u,v,h=0)=>hub(a+(v-.5)*(ev?.664-.24*u:half?.17-.076*u:hatch?.274:.35-.217*u)+half*(.052+.134*u)+(ev?.219:.087)*u*u,.219+.381*u,.093+.016*sin(PI*u)-h)
     grid(alloy,2,1,(u,v)=>spoke(u,v))
     for(let k of [0,1])grid(brake,1,1,(u,v)=>spoke(u,k,v*.038))
    }
   }
   if(!deep){
    grid(brake,1,20,(v,u)=>hub(u*tau,.199+.035*v,.105-.007*v),true,true)
    const lugs=premium?6:5
    for(let j=0;j<lugs;j++)grid(voids,5,1,(u,v)=>hub(j*tau/lugs+.19*v*cos(u*tau),.162+.031*v*sin(u*tau),.111))
   }
   pivot=null
   contact(cx,side*wheelSide,.446,.247,.891)
  }
  if(hire){
   if(cab){
   // Registration, not shell, controls the roof box and dash meter.
   head=[0,-1]
   box(black,-.329,0,H+.014,1.02,.305,.07)
   box(black,-.329,0,H+.211,1.03,.185,.344)
   box(alloy,-.329,0,H+.383,1.042,.193,.022)
   box(black,frontBase-.297,-.004,dash+.13,.153,.264,.088)
   box(beacon,frontBase-.377,-.004,dash+.136,.011,.149,.043)
   for(let s of [-1,1]){
    for(let x of [-.683,.025]){
      box(black,x,s*.296,H+.013,.071,.591,.039)
      box(black,x,s*.576,H-.007,.099,.053,.089)
    }
    numberBox(s,-.329+s*.567,H+.188)
    box(black,-.329+.536*s,0,H+.102,.095,.143,.111)
   }
   const point=(u,v,e)=>[u,e*.096,H+v]
   for(const e of [-1,1]){
    decal(point(-.329+.507*e,.055,e),point(-.329-.507*e,.055,e),point(-.329-.507*e,.365,e),point(-.329+.507*e,.365,e),258,258,252,92)
   }
   head=null
   }else{
    // Low medallion light without an advertising board, as on compact
    // electric cabs and many of the longer sliding-door taxis.
     head=[0,-1]
    box(black,-.314,0,H+(carrier?.034:-.004),.284,.478,carrier?.127:.053)
     for(const e of [-1,1])numberBox(e,-.314+e*.034,H+(carrier?.154:.085))
     head=null
    for(const e of [-1,1]){
     if(carrier){
      // Sliding door rail and broad, non-slip curb step.
      const track=(u,v,d)=>body(-1.982+.935*u,1.073+.032*v+.012*u,e,d)
      grid(black,7,1,(u,v)=>track(u,v,.017))
      bead(alloy,9,u=>track(u,.85,.024),.006)
      box(black,-.091,e*(W-.013),.179,2.22,.182,.059)
      for(let n=0;n<3;n++)box(trim,-.1,e*(W+.014+n*.019),.212,2.13,.01,.008)
     }else{
      bead(black,10,u=>body(-1.084+2.132*u,.269+.063*(2*u-1)**2,e,.017),.039)
     }
    }
   }
   for(const e of [-1,1]){
    const door=(u,v)=>body(.401-u*.339*e,(plug||hybrid?.654:.691)+.171*v,e,.016)
    decal(door(-1,-1),door(1,-1),door(1,1),door(-1,1),259,1,251,123)
    const rates=(u,v)=>body(-.604-u*.248*e,(plug||hybrid?.693:.735)+.094*v,e,.017)
    decal(rates(-1,-1),rates(1,-1),rates(1,1),rates(-1,1),258,1867,252,99)
    const app=(u,v)=>cabin((hybrid?-1.091:plug?-1.198:-1.329)-e*.102*u,(hybrid?-.751:plug?-.856:-1.108)-e*.097*u,.221+.061*v,e,.014)
    decal(app(-1,-1),app(1,-1),app(1,1),app(-1,1),258,1986,252,60)
    const code=(u,v)=>body((hybrid||carrier?-1.385:-1.445)-e*.148*u,(plug||hybrid?.924:carrier?.996:1.042)+.057*v,e,.038)
    decal(code(-1,-1),code(1,-1),code(1,1),code(-1,1),515,386,250,123)
   }
  }
  contact(0,0,L+.41,W+.271,.512)
  contact(0,0,L+.084,W+.073,.741)
  for(let j of [-1,1])contact(j*(L-.417),0,.71,W+.037,.631)
  contact(0,0,L+.13,W+.091,.368,H*.493)
  contact((frontBase+backBase)*.5,0,.5*(frontBase-backBase)+.302,W+.047,.401,H*.876)
 }
 // All models share one set of geometry per shape and detail level.
 // Instances carry wheel phase, paint in linear light, registration and braking.
 const random=k.rng(81097)
 const patterns=[
  [4.89,1.91,1.78,'suv'], [4.79,1.84,1.47,'sedan'], [4.18,1.76,1.49,'hatch'],
  [4.69,1.84,1.55,'wagon'], [4.66,1.86,1.69,'taxi'], [5.72,1.997,2.46,'van'],
  [7.31,2.14,3.33,'truck'], [4.87,1.88,1.44,'sport'], [4.56,1.86,1.626,'suv']
 ]
 if(templatesOnly)patterns.push([4.72,1.88,1.479,'electric'],
   [4.9,1.925,1.797,'suv'],[4.728,1.882,1.614,'electric'],[7.31,2.14,3.16,'parcel'],[7.31,2.14,3.33,'loading'],
   [7.31,2.14,2.819,'school'],[4.79,1.84,1.47,'sedan'])
 const colors=[0x101217,0x1c1e21,0x2d373e,0xced0ce,0xefeee8,0xe3ded6,0x373635,0x1a2130,0x989c9d,0x142237,0x121313,0x303737,0xf4f4ed,0x272727,0x6d191f,0x364339]
 const entries=[],traffic=templatesOnly?[]:(k.traffic=[]),roads=[]
 const modelOf=[8,1,2,0,7,2,3,0,4,1,0,1,3,0]
 const hydrants=k.blocks.filter(b=>abs(b[2]-.21)<.00001)
 const vehicle=(x,z,degrees,model,color,plate,scale=[1,1,1])=>{
   const [len,width,height]=patterns[model],angle=degrees*PI/180
   const rotation=new T.Matrix4().makeRotationY(-angle).scale(new T.Vector3(...scale))
   const q={x,z,model,angle,len:len*scale[2],width:width*scale[0],height:height*scale[1],matrix:rotation.setPosition(x,0,z),
    tint:new T.Color(color),plate,spin:random()*tau,brake:0,near:false}
   entries.push(q)
   return q
 }
 function colorFor(m){
  if(m===4)return 0xffb000
  if(m===5||m===6)return random()>.16?0xe9e9e3:0xbebfba
  return colors[Math.floor(random()*colors.length)]
 }
 const plateFor=m=>m===4?8:(()=>{const n=Math.floor(random()*13);return n<8?n:n+1})()
 function parkAt(x,z,degrees,m,color,index,scale){
   const q=vehicle(x,z,degrees,m,color,index,scale)
   const steps=q.len>5.5?6:4
   for(let f=0;f<=steps;f++){
    const d=(f/steps-.5)*(q.len-q.width+.08)
    k.block(x+sin(q.angle)*d,z-cos(q.angle)*d,q.width*.467)
   }
 }
 if(!templatesOnly)for(let i=0;i<vehicles.length;i++){
  const [x,z,a,l,w,h,,color]=vehicles[i],m=modelOf[i],q=patterns[m]
  parkAt(x,z,a,m,color,i,[w/q[1],h/q[2],l/q[0]])
 }
 const xSt=[-315,-154,10,135],zSt=[-75,0,75]
 const slots=[0,1,2,3,0,1,2,0,1,7,8,5,0,6,8,1,7,0,2,5]
 function populate(axis,center,start,end,dir){
   const onX=axis==='X',curb=onX?(center===10?6.7:5.7):4.35
   for(const side of [-1,1]){
    let q=start+4.7+random()*8.5
    while(q<end-5){
     const m=slots[Math.floor(random()*slots.length)],spec=patterns[m]
     const w=spec[1],l=spec[0],across=center+side*(curb-w*.5-.21-random()*.161)
     // Offset parking protects the cycle lanes on Grand and Prince.
     // Keep the hydrant sightline and the original slot sequence.
     const protectedLane=onX&&k.height&&window.SohoStreet?.paint&&
       (center===135&&side>0||center===-315&&side<0)
     const x=onX?q:across
     const z=protectedLane?center+side*2.4+(across-center-side*4.45)*.22:onX?across:q
     if(!hydrants.some(([a,b])=>Math.abs((onX?b:a)-across)<3.15&&Math.abs((onX?a:b)-q)<l*.5+4.58)){
      parkAt(x,z,(onX?dir*90:dir>0?180:0)+(random()-.5)*(l>5?1.4:3.8),m,colorFor(m),plateFor(m),[1,.984+random()*.032,.98+random()*.04])
     }
     q+=l*.5+6.4+random()*7+(random()<.163?9:0)
    }
   }
 }
 if(!templatesOnly)for(const x of zSt)for(const [a,b] of [[-306,-163],[-145,0],[20,126]]){
  if(x!==0||a!==-145)populate('Z',x,a,b,x===0?-1:1)
 }
 if(!templatesOnly)for(const z of xSt)for(const [a,b] of [[-67.3,-7.7],[7.7,67.3]])populate('X',z,a,b,z===-154||z===135?1:-1)

 // A car's route coordinate s increases even in a westbound lane. It is
 // periodic past the end of the playable district. Keep vehicles in order
 // through red lights and approaching the person walking across the street.
 function addLane(axis,center,dir,start,end,count){
  const onX=axis==='X',origin=dir>0?start:end,span=end-start
  const crossings=(onX?zSt:xSt).map(p=>(p-origin)*dir).sort((a,b)=>a-b)
  const road={axis,center,dir,span,onX,origin,crossings,queue:[]}
  const x=onX?origin:center,z=onX?center:origin
  for(let i=0;i<count;i++){
   const m=(onX&&i===1)||(!onX&&i===(center===0?3:6))?4:slots[Math.floor(random()*slots.length)]
   let s=(i+.32+random()*.36)*span/count
   for(const node of crossings)if(s>node-24&&s<node+14)s=s<node-5?node-24:node+14
   const a=(onX?90*dir:dir===1?180:0)
   const q=vehicle(x,z,a,m,colorFor(m),plateFor(m))
   q.phase=s;q.car=new T.Group();q.car.position.set(x,0,z)
   q.car.rotation.y=-q.angle;q.dir=onX?dir:0;q.axis=axis;q.direction=dir
   q.fresh=true
   q.v=(onX?7.82:6.11)+random()*1.34-(m===6?.8:0)
   q.speed=q.v;q.active=true
   traffic.push(q);road.queue.push(q)
  }
  roads.push(road)
 }
 // Manhattan drives these same streets as through routes from the
 // adjacent city tiles. Retain the loops in a standalone SoHo scene.
 const localLoops=!templatesOnly&&!(k.height&&window.SohoTraffic)
 if(localLoops)for(const z of xSt)addLane('X',z,z===-154||z===135?1:-1,-142,148,k.eco?5:6)
 if(localLoops)for(const x of zSt)addLane('Z',x,x===0?-1:1,-386,212,k.eco?8:10)
 function updatePos(road,q){
  const real=road.origin+road.dir*q.phase
  q.x=road.onX?real:road.center
  q.z=road.onX?road.center:real
  q.car.position.set(q.x,0,q.z)
  q.matrix.setPosition(q.x,0,q.z)
 }
 for(const road of roads)for(const q of road.queue)updatePos(road,q)
 function drive(time,dt){
  const light=k.signalPhase?k.signalPhase(time):'X'
  for(const road of roads){
   const {onX,origin,center,dir,queue,crossings,axis,span}=road
   const eyeS=((onX?eye.x:eye.z)-origin)*dir
   // The camera may be hovering directly over the centreline or
   // standing upstairs. Only a person on the street can block this lane.
   const eyeNear=k.flying||abs((eye.y??1.65)-(k.sohoGrade||0))>3.45?
     Infinity:abs((onX?eye.z:eye.x)-center)
   for(let i=0;i<queue.length;i++){
    const q=queue[i],next=queue[(i+1)%queue.length]
    const s=q.phase,front=s+q.len*.5
    let room=(next.phase-s+span)%span-(q.len+next.len)*.5-1.74
    let wanted=Math.min(q.v,Math.sqrt(max(0,next.speed*next.speed+5*(room-next.speed*.48))))
    if(eyeNear<q.width*.5+1.04&&eyeS>s){
     const free=eyeS-front-1.21
     room=min(room,free)
     wanted=min(wanted,Math.sqrt(7*max(0,free)))
    }
    for(const node of crossings){
     const left=node-front,stop=left-(onX?7.34:center===0?9.74:9.34)
     if(stop<-.14||stop>25)continue
     // Do not enter an obstructed intersection, even on a green light.
     let blocked=room<left+q.len+6&&next.speed<1
     if(!blocked)for(const other of traffic){
      if(other.axis===axis)continue
      const across=onX?other.x:other.z,along=onX?other.z:other.x
      if(abs(across-(origin+dir*node))<1&&abs(along-center)<other.len*.5+(onX?9.02:7.04)){blocked=true;break}
     }
     const amber=light===axis.toLowerCase()
     if(blocked||(light!==axis&&(!amber||stop>q.speed*q.speed/7))){
      room=min(room,stop)
      wanted=min(wanted,Math.sqrt(5.6*max(0,stop)))
     }
    }
    q.target=max(0,min(room/max(.001,dt),wanted))
   }
   for(const q of queue){
    if(q.fresh&&dt>0){
     if(q.target<q.speed){q.speed=q.target;q.holdBrake=.19}
     q.fresh=false
    }
    const before=q.speed
    q.speed=max(0,min(q.speed+dt*2.03,max(q.target,q.speed-dt*6.8)))
    if(q.target===0&&dt>0)q.speed=0
    if(dt>0){
     q.holdBrake=q.target<.24||before-q.speed>.89*dt?.197:max(0,(q.holdBrake||0)-dt)
     q.brake=q.holdBrake>0&&q.speed-before<.63*dt?1:0
    }
    if(dt>0)q.dive=(q.dive||0)+(max(-.005,min(.013,(before-q.speed)*.00218/dt))-(q.dive||0))*min(1,dt*8.6)
    const move=q.speed*dt
    q.phase=(q.phase+move)%span
    q.spin=(q.spin+move/(q.model===6||q.model===5?.391:[0,8,4].includes(q.model)?.362:q.model===2?.303:.331))%tau
    updatePos(road,q)
   }
  }
 }
 const bodyMat=glazing(false),glassMat=glazing(true)
 const contactMat=new T.ShaderMaterial({
  name:name+'Ground contact',transparent:true,depthWrite:false,
  // Multiply even dark paving by a soft contact lobe. A constant RGB
  // target can lighten asphalt at night. The independent alpha channel
  // occludes the wet reflection only directly under the vehicle.
  blending:T.CustomBlending,blendSrc:T.ZeroFactor,blendDst:T.SrcColorFactor,
  blendSrcAlpha:T.OneFactor,blendDstAlpha:T.OneMinusSrcAlphaFactor,
  uniforms:{...k.actorLight?.projectionUniforms,mcSun,mcClimate:climate},
  vertexShader:`#include <common>
  #include <logdepthbuf_pars_vertex>
  ${k.actorLight?.projectionSource||''}
  uniform vec3 mcSun;uniform vec4 mcClimate;
  attribute vec4 mcShade;attribute vec4 mcTravel;attribute vec2 lamps;varying vec4 mcMask;void main(){
   mcMask=mcShade;
   vec3 p=position;
   if(mcShade.w>0.){
    // Project a soft silhouette onto the fitted road tangent. SoHo's static
    // sun-casters already handle parked cars, so skip this lobe there.
    ${templatesOnly?'':'if(lamps.x<0.)p=vec3(0.);'}
    vec3 ray=mcSun*mat3(instanceMatrix);
    p.xz-=mcShade.w*ray.xz/max(.39,ray.y);
    mcMask.z*=mcClimate.w;
    ${k.actorLight?'mcMask.z*=originalProjection((modelMatrix*instanceMatrix[3]).xyz);':''}
   }
   vec2 load=mix(mcTravel.xy,mcTravel.zw,smoothstep(-1.32,1.32,p.z));
   p.y+=mix(load.x,load.y,smoothstep(-.63,.63,p.x));
   gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(p,1.);
   #include <logdepthbuf_vertex>
  }`,
  fragmentShader:`#include <logdepthbuf_pars_fragment>
  uniform vec4 mcClimate;
  varying vec4 mcMask;void main(){
  #include <logdepthbuf_fragment>
  vec2 t=mcMask.xy*mcMask.xy;
  float r=dot(t,t);
  float a=mcMask.z*(1.-smoothstep(mcMask.w>0.?.507:.034,1.,r));
  float footprint=mcMask.w>0.?0.:mcClimate.z*min(1.,1.22*a);
  gl_FragColor=vec4(vec3(1.)-vec3(.967,.954,.931)*a,footprint);
  #include <colorspace_fragment>
  }`
 })
 const signs=new T.MeshStandardMaterial({map:atlas,side:T.DoubleSide,alphaTest:.265,roughness:.38})
 signs.name=name+'Cab markings and plates'
 signs.onBeforeCompile=sh=>{
  sh.vertexShader='attribute vec4 lamps;varying float mcForHire;\n'+sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
    ${packageShape}
    // Cab door, roof, rates and quarter panel occupy their own rectangles
    // in the atlas. Keep the bumper plates and windshield tag on both.
    bool cabInk=uv.x>.5&&uv.x<1.5&&(uv.y>.82||uv.y<.09||uv.x>1.&&uv.y>.74);
    if(cabInk&&!${taxiPlate})transformed=vec3(0.);
    // Some service vans carry just the small cab-door transfer and unit
    // number. The lower door badge and the registration remain visible.
    if(uv.x>.5&&uv.x<1.&&uv.y>.762&&uv.y<.814&&lamps.z<-.105&&transformed.y>1.2)transformed=vec3(0.);
  `).replace('#include <uv_vertex>',`#include <uv_vertex>
    mcForHire=lamps.x>=0.&&lamps.z>0.&&uv.x>.5&&uv.x<1.&&uv.y>.88&&uv.y<.937?1.:0.;
    // All selectors use the original per-instance serial. Compact
    // medallion cells live alongside the three legacy roof boards.
    float med=lamps.y>23.5?lamps.y-24.:
       abs(lamps.y-14.5)<.71?lamps.y-13.:0.;
    vec2 pos=vec2(uv.x*512.,(1.-uv.y)*2048.);
    if(uv.x>2.5){
      vMapUv.x+=mod(lamps.y,4.)*.125-2.;
    }else if(uv.x>1.5){
      vMapUv.x-=1.;
    }else if(uv.x>1.&&uv.y>.741){
      vec2 offset=vec2(514.+84.*mod(med,3.),384.+36.*floor(med/3.));
      pos=offset+vec2(2.)+(pos-vec2(515.,386.))*vec2(80./250.,32./123.);
      vMapUv=vec2(pos.x/512.,1.-pos.y/2048.);
    }else if(lamps.y>26.5){
      float n=med-3.;
      if(uv.x<.5){
        pos=vec2(512.+128.*mod(n,2.),492.+60.*floor(n*.5))+vec2(1.)+
          (pos-vec2(2.,1.))*vec2(126./252.,58./126.);
      }else if(uv.y>.88&&uv.y<.937){
        pos=vec2(514.+84.*mod(n,3.),672.+32.*floor(n/3.))+vec2(1.)+
          (pos-vec2(258.,130.))*vec2(82./252.,30./92.);
      }else if(uv.y>.821&&uv.y<.875){
        // Don't tie a campaign or passenger to a body style.
        float ad=floor(fract(lamps.z*2.349+lamps.y*.324)*5.);
        if(ad<2.)pos=vec2(514.,2.+128.*ad)+pos-vec2(258.);
        else if(ad>2.5)pos=(ad<3.5?vec2(258.,354.):vec2(514.,746.))+
          (pos-vec2(258.))*vec2(1.,20./92.);
      }
      vMapUv=vec2(pos.x/512.,1.-pos.y/2048.);
    }else if(lamps.y>23.5){
      // Use a dark, rectangular label on the front doors and a pale hail
      // zone sticker on the back doors. Match the TLC plate at both ends.
      if(uv.x<.5){vMapUv.x+=1.;vMapUv.y-=(lamps.y-16.)/16.;}
      else if(uv.y>.938){vMapUv.x+=.5;vMapUv.y-=242./2048.;}
      else if(uv.y>.88){
        if(lamps.y>24.5)vMapUv.y-=(1536.+(lamps.y-25.)*96.)/2048.;
      }else if(uv.y>.82){
        vMapUv.x+=.5;vMapUv.y=1.-(774.+(2048.*(1.-uv.y)-258.)*.197)/2048.;
      }else if(uv.y<.095&&uv.y>.032){
        vMapUv.x+=.5;vMapUv.y=1.-(969.+(2048.*(1.-uv.y)-1867.)*.489)/2048.;
      }
    }else if(uv.x<.5){
      if(lamps.y>15.5){vMapUv.x+=1.;vMapUv.y-=(lamps.y-8.)/16.;}
      else vMapUv.y-=lamps.y/16.;
    }
    else if(uv.y>.88&&uv.y<.937&&lamps.y>13.5)vMapUv.y-=(1536.+(lamps.y-14.)*96.)/2048.;
    else if(uv.x<1.&&uv.y>.821&&uv.y<.875&&lamps.y>13.5){
     vMapUv.x+=.5;
     vMapUv.y+=(256.-128.*(lamps.y-14.))/2048.;
    }
    else if(uv.x<1.&&uv.y<.82&&uv.y>.2)vMapUv.y-=mod(lamps.y,5.)*.125;
    vMapUv.x*=2./3.;`)
  sh.uniforms.mcClimate=climate
  sh.fragmentShader='uniform vec4 mcClimate;varying float mcForHire;\n'+sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*vec3(1.02,.946,.816)*mcForHire*(1.+.89*mcClimate.x);')
 }
 // Stationary vehicles have static subpixel edges just like the
 // surrounding railings. Let the temporal resolve accumulate that
 // detail while the brakes are held. The small cabin motion and lamps
 // keep their own reactive mask so a blink doesn't smear the grille.
 k.inMotion?.(bodyMat,'lamps.x>=0.&&(lamps.x<1.6||mcFinish.w>1.5&&mcFinish.w<2.5||mcFinish.w< -4.5&&mcFinish.w> -6.)')
 k.inMotion?.(signs,'lamps.x>=0.&&lamps.x<1.6')
 // One deformation field for sheet metal, seams, lamps and decals. Keep tire
 // geometry and axle points in the original suspension frame.
 function form(model,mesh){
  if(model===6||model>=12&&model<=14||mesh===marks)return
  const [l,w,h]=patterns[model],L=l/2,W=w/2
  const nose=model===0?.048:model===7?.127:model===4?.064:model===9?.146:model===15?.077:.097
  const slope=model===0?.011:model===1?.058:model===7?.076:model===9?.064:model===15?.041:.033
  const ease=t=>{t=min(1,max(0,t));return t*t*(3-2*t)}
  for(let i=0,j=0;i<mesh.p.length;i+=3,j+=2){
   if(mesh.axle[j]>0)continue
   const x=-mesh.p[i+2],z=mesh.p[i+1]+.145,y=mesh.p[i],a=abs(y)
   if(model===5){
    // Roll the bumper corners into the flanks, taper the D pillars and
    // crown the roof. Use the same field for cargo logos, rack and glass.
    const nose=ease((x-L+.767)/.781),tail=ease((-x-L+.476)/.476)
    const bow=ease((a-W+.378)/.378),high=ease((z-1.226)/1.178)
    mesh.p[i]*=1.-.056*nose*bow-.032*tail*bow-.031*high
    mesh.p[i+1]-=.081*nose*ease((z-.49)/.547)+.047*high*bow
    mesh.p[i+2]+=.059*bow*(nose-tail)+.083*high*ease((x-.39)/.91)
    continue
   }
   const fore=ease((x-L*.414)/(L*.59)),aft=ease((-x-L*.62)/(.39*L))
   const lower=ease((z-.389)/.53),top=ease((z-h+.33)/.29)
   const lip=ease((abs(x)-L+.571)/.56),side=ease((a-W+.166)/.17)
   const roll=ease((z-.641)/.412)
   mesh.p[i]=y*(1-(model===0||model===10?.012:.047)*lip*side-.017*top)
   mesh.p[i+1]-=lower*(fore*nose+aft*slope)+.042*roll*side+.024*lip*side
   const bend=model===0&&x<0?.026*ease((z-.59)/.738):.054*roll
   mesh.p[i+2]+=Math.sign(x)*lip*(bend+.038*(1-ease((z-.155)/.118))+.014*side)
  }
 }
 function joinPanels(geo){
  // Only weld coincident paint normals. Opposing patch windings are
  // intentional on this double-sided shell, so match their signs first.
  const {position:p,normal:n,mcFinish:f}=geo.attributes,map=new Map()
  const a=new T.Vector3(),b=new T.Vector3(),sum=new T.Vector3(),q=t=>Math.round(t*5000)
  for(let i=0;i<p.count;i++){
   if(f.getW(i)<.61||f.getW(i)>1)continue
   const key=q(p.getX(i))+q(p.getY(i))*32768+q(p.getZ(i))*1073741824
   const j=map.get(key)
   if(j===undefined){map.set(key,i);continue}
   a.fromBufferAttribute(n,j);b.fromBufferAttribute(n,i)
   const d=a.dot(b)
   if(abs(d)<.297)continue
   const s=d<0?-1:1
   sum.copy(a).addScaledVector(b,s).normalize()
   n.setXYZ(j,sum.x,sum.y,sum.z);n.setXYZ(i,s*sum.x,s*sum.y,s*sum.z)
  }
 }
 // Radial headlamps, tread and hub caps share the same patch maker as
 // the sheet metal. A ring of radius zero has just one triangle per
 // segment. Remove its collapsed half before building vertex normals.
 function compactFaces(index,p){
  let n=0
  for(let i=0;i<index.length;i+=3){
   const a=index[i]*3,b=index[i+1]*3,c=index[i+2]*3
   const x=p[b]-p[a],y=p[b+1]-p[a+1],z=p[b+2]-p[a+2]
   const u=p[c]-p[a],v=p[c+1]-p[a+1],w=p[c+2]-p[a+2]
   const nx=y*w-z*v,ny=z*u-x*w,nz=x*v-y*u
   if(nx*nx+ny*ny+nz*nz<1e-15)continue
   if(n!==i){index[n]=index[i];index[n+1]=index[i+1];index[n+2]=index[i+2]}
   n+=3
  }
  index.length=n
 }
 // A collision changes only the affected model batch. Its normal material
 // stays untouched. A second program for each surface shares the atlases,
 // geometry, render order and draw call. The same three local contacts
 // drive paint, windows and badges through both levels of detail.
 const imprint=`
   // Four columns of instanceMatrix plus the road/lighting attributes
   // leave only two inputs on some WebGL2 drivers. Every 24-bit integer
   // below is represented exactly in highp. Unpack only for dented bodies.
   attribute vec4 mcSheetA,mcSheetB;
   vec4 mcExtents,mcImpactA,mcImpactB,mcImpactC;
   vec2 mcPair(float x){return vec2(mod(x,4096.),floor(x/4096.));}
   vec4 mcDecode(vec2 p){
     return (vec4(mcPair(p.x),mcPair(p.y))-2047.)*(1./2047.)*vec4(mcExtents.xy,1.,1.);
   }
   void mcRead(){
     mcExtents=vec4(mcPair(mcSheetA.x),mcPair(mcSheetA.y))*vec4(vec3(1./512.),1.);
     mcImpactA=mcDecode(mcSheetA.zw);
     mcImpactB=mcDecode(mcSheetB.xy);
     mcImpactC=mcDecode(mcSheetB.zw);
   }
   varying vec4 mcDamage;
   // Input is in car space. hit.xy is the contact in metres along right
   // and forward. hit.zw is the inward normal scaled by accumulated damage.
   vec4 mcPress(vec3 p,vec4 hit){
     float power=length(hit.zw);
     if(power<.0001)return vec4(0.);
     vec2 a=vec2(p.x,-p.z),delta=a-hit.xy;
     float W=mcExtents.x,L=mcExtents.y,H=mcExtents.z;
     float h=p.y+.145;
     float front=smoothstep(.415,.915,abs(hit.w)/power);
     float back=L-a.y*sign(hit.y);
     float inset=W-a.x*sign(hit.x);
     float across=1.-smoothstep(.123,1.56*W,abs(delta.x));
     float along=1.-smoothstep(.142,1.213,abs(delta.y));
     float end=across*(1.-smoothstep(.104,.92,back));
     float door=along*(1.-smoothstep(.041,.483,inset));
     float below=1.-smoothstep(.612,.909,h);
     float upper=smoothstep(.8,1.51,h);
     float hold=smoothstep(.041,.331,h)*(1.-.87*upper);
     // Leave the rolling assembly at its physical contact. The upper
     // part of the wing can buckle above it, but the arch has a stop.
     float arch=smoothstep(.42,.56,abs(a.y)/L)*below;
     float flank=smoothstep(.414,.718,abs(a.x)/W);
     float outer=1.-.831*arch;
     float dip=1.-smoothstep(.0,.087,abs(h-.574+.115*delta.y));
     float strain=mix(door,end,front);
     float sweep=1.-smoothstep(.0,.177,abs(back-.514-.127*delta.x));
     float ridge=sweep*across*front*smoothstep(.558,.798,h)*(1.-upper);
     float endTravel=min(.211*end,max(0.,.67-back)*.57);
     float travel=mix(.113*strain,endTravel,front);
     travel*=1.-.22*arch*flank;
     float breadth=mix(.124*door*(.8+.31*dip)*outer,.046*strain,front);
     vec3 move=vec3(hit.z*breadth,power*(.116*ridge-.041*strain),-hit.w*travel)*hold;
     // Carry shock a little farther into laminated glazing than the
     // metal fold. This avoids sliding the cabin toward the driver.
     float shock=mix(along*(1.-smoothstep(.224,.56,inset)),
                     across*(1.-smoothstep(.822,2.12,back)),front);
     return vec4(move,power*max(strain,shock));
   }
   vec4 mcPressure(vec3 p,out vec4 selected){
      selected=mcImpactA;
      vec4 a=mcPress(p,mcImpactA);
      if(mcExtents.w<1.5)return a;
      vec4 b=mcPress(p,mcImpactB);
      vec4 c=mcExtents.w>2.5?mcPress(p,mcImpactC):vec4(0.);
      if(b.w>a.w)selected=mcImpactB;
      if(c.w>max(a.w,b.w))selected=mcImpactC;
      // Blend repeated and neighbouring impressions without pushing
      // the panel through twice or leaving a step where the two meet.
      vec3 weights=vec3(a.w,b.w,c.w);weights*=weights;
      vec3 move=mat3(a.xyz,b.xyz,c.xyz)*weights/max(.00001,dot(weights,vec3(1.)));
      return vec4(move,max(max(a.w,b.w),c.w));
   }`
 const crack=`
   // Local distances keep cracks and abrasion attached to a moving panel.
   float mcBreak(vec2 q){
     float r=length(q),phi=atan(q.y,q.x+.000001);
     float warp=.004*sin(87.*q.x+137.*q.y)+.0015*cos(187.*q.x-221.*q.y);
     float spoke=fract(1.433*phi+29.*warp+1.49*r);
     float hoop=fract(18.*(r+warp)+.121*sin(5.*phi));
     float w=clamp(length(fwidth(q)),.0005,.026);
     float ray=1.-smoothstep(.00065,.00148+.624*w,min(spoke,1.-spoke)*r*.697);
     float circle=1.-smoothstep(.013,.031+5.83*w,min(hoop,1.-hoop));
     return max(ray*(1.-smoothstep(.076,.358,r)),circle*(1.-smoothstep(.057,.158,r)))
            *(1.-.74*smoothstep(.005,.023,w));
   }`
 let variants,retired=false,damageWarm=false,damageReady=true
 function damagedMaterial(base,glass,decal){
   const m=base.clone()
   const key=base.customProgramCacheKey()
   m.name=base.name+' · impact'
   m.customProgramCacheKey=()=>key+'/impression-1'
   m.onBeforeCompile=function(sh,renderer){
     base.onBeforeCompile.call(this,sh,renderer)
     const movable=decal?'true':glass?'axle.x<=0.':'axle.x<=0.&&!(mcFinish.w>1.5&&mcFinish.w<2.5)'
     sh.vertexShader=imprint+sh.vertexShader
       .replace('#include <beginnormal_vertex>',`
        #include <beginnormal_vertex>
        vec3 mcOffset=vec3(0.);
        mcDamage=vec4(0.);
        if(mcSheetA.x>0.&&${movable}){
           mcRead();
           vec4 selected,other;
           vec4 dent=mcPressure(position,selected);
           if(dent.w>.0001){
             mcOffset=dent.xyz;
             // Evaluate the tangent plane through the same field. No
             // second mesh, depth offsets, cuts or separate damage cards.
             vec3 axis=abs(objectNormal.y)>.874?vec3(1.,0.,0.):vec3(0.,1.,0.);
             vec3 u=cross(axis,objectNormal);
             u*=.003*inversesqrt(max(.000001,dot(u,u)));
             vec3 v=cross(objectNormal,u);
             u+=mcPressure(position+u,other).xyz-mcOffset;
             v+=mcPressure(position+v,other).xyz-mcOffset;
             vec3 folded=cross(u,v);
             if(dot(folded,folded)>1.e-14)objectNormal=normalize(folded);
             bool front=abs(selected.w)>abs(selected.z);
             float across=front?position.x-selected.x:-position.z-selected.y;
             float high=position.y+.145;
             ${glass?`
               float centre=clamp(mcExtents.z*.666,1.011,1.752);
               mcDamage=vec4(across*.79,high-centre,dent.w,1.);
             `:decal?`
               mcDamage=vec4(across,high-.567,dent.w,0.);
             `:`
               bool lamp=mcFinish.w<-.5&&(mcFinish.w> -5.6||abs(mcFinish.w+8.)<.1);
               if(lamp){
                 float lens=abs(position.x)-.69*mcExtents.x;
                 mcDamage=vec4(lens,high-min(.893,mcExtents.z*.389),dent.w,1.);
               }else mcDamage=vec4(across,high-.567,dent.w,0.);
             `}
           }
        }`)
       .replace('#include <begin_vertex>','#include <begin_vertex>\n transformed+=mcOffset;')
     sh.fragmentShader='varying vec4 mcDamage;\n'+(decal?'':crack)+sh.fragmentShader
       .replace('#include <opaque_fragment>',`
         if(mcDamage.z>.046){
            vec2 q=mcDamage.xy;
            float severity=mcDamage.z;
            ${glass?`
              float broken=smoothstep(.286,.889,severity);
              float fissure=mcBreak(q)*broken;
              vec3 edge=vec3(.298,.35,.401)+.312*outgoingLight;
              outgoingLight=mix(outgoingLight,edge,fissure);
              diffuseColor.a=mix(diffuseColor.a,.94,min(1.,.198*broken+.868*fissure));
            `:`
              ${decal?'':`
              if(mcDamage.w>.5){
                float loss=smoothstep(.253,.579,severity);
                float fissure=mcBreak(q)*smoothstep(.165,.738,severity);
                vec3 glass=vec3(.018,.019,.022)+.084*diffuseColor.rgb;
                outgoingLight=mix(outgoingLight,glass,loss);
                outgoingLight=mix(outgoingLight,vec3(.174,.198,.217),.869*fissure);
              }else`}
              {
                // A scrape follows the contact tangent. The two deeper
                // lines expose metal inside a wider scuffed clearcoat.
                float d=q.y+.113*q.x+.022*sin(7.8*q.x)+.003*sin(73.*q.x);
                float w=max(.001,fwidth(d));
                float nick=1.-smoothstep(.001,.004+w,min(abs(d-.011),abs(d+.019)));
                float scraped=(1.-smoothstep(.018,.141,abs(d)))*(1.-smoothstep(.053,.681,abs(q.x)));
                float dirt=.761+.194*sin(265.*d+3.*sin(17.*q.x))*(1.-smoothstep(.002,.012,w));
                float cut=smoothstep(.064,.799,severity)*scraped*dirt;
                outgoingLight*=1.-.289*cut;
                outgoingLight=mix(outgoingLight,vec3(.179,.167,.157),cut*(.279+.721*nick));
              }
            `}
         }
         #include <opaque_fragment>`)
   }
   return m
 }
 function impactMaterials(){
   if(!variants)variants=[damagedMaterial(bodyMat,false,false),damagedMaterial(glassMat,true,false),
                          damagedMaterial(signs,false,true)]
   return variants
 }
 // Compile once behind the loader or on first entry for streamed fleets.
 // The compiler proxies borrow the original meshes.
 function warmImpact(runtime){
   if(damageWarm||!runtime?.prepare?.swap)return
   // Keep the intact body visible until all three impact programs are
   // linked. A first-frame collision must never show a shadow by itself.
   damageWarm=true;damageReady=false
   const mats=impactMaterials(),root=new T.Group()
   for(const part of batches[4][0].parts){
     const i=part.material===bodyMat?0:part.material===glassMat?1:part.material===signs?2:-1
     if(i<0)continue
     const proxy=new T.Mesh(part.geometry,mats[i])
     proxy.isInstancedMesh=true;proxy.instanceMatrix=part.instanceMatrix;proxy.instanceColor=null
     root.add(proxy)
   }
   runtime.prepare.swap(root,()=>{damageReady=true},()=>!retired)
 }
 function packHit(v){return Math.round(2047*(1+max(-1,min(1,v))))}
 function recordHit(data,j,event){
   const a=event.age==null?1:min(1,max(0,event.age*10))
   const u=event.ns,v=event.nf,m=Math.hypot(u,v)
   const force=m>1e-5?min(1,max(0,event.amount))*a*a*(3-2*a)/m:0
   data[j]=packHit(event.side)+4096*packHit(event.along)
   data[j+1]=packHit(u*force)+4096*packHit(v*force)
 }
 function impactSheet(parts,count,spec){
   const mats=impactMaterials(),base=[bodyMat,glassMat,signs]
   const W=spec[1]*.5,L=spec[0]*.5,H=spec[2]
   const size=Math.round(W*512)+4096*Math.round(L*512),roof=Math.round(H*512)
   const stream=new T.InstancedInterleavedBuffer(new Float32Array(count*8),8).setUsage(T.DynamicDrawUsage)
   const labels=['mcSheetA','mcSheetB'],active=[]
   for(const part of parts){
     const i=base.indexOf(part.material)
     if(i<0)continue
     active.push([part,i])
     for(let j=0;j<labels.length;j++)part.geometry.setAttribute(labels[j],new T.InterleavedBufferAttribute(stream,4,j*4))
   }
   const data=stream.array
   let used=false,showing=false
   return {
     put(i,events){
       const j=i*8,n=min(3,events?.length||0)
       data[j]=n?size:0
       if(!n)return
       used=true
       data[j+1]=roof+4096*n
       for(let r=0;r<n;r++)recordHit(data,j+2+r*2,events[r])
     },
     commit(){
       const reveal=used&&damageReady
       if(reveal!==showing){
         for(const [o,i] of active)o.material=reveal?mats[i]:base[i]
         showing=reveal
       }
       if(reveal)stream.needsUpdate=true
       used=false
     }
   }
 }
 function makeBatch(model,far){
  const spec=patterns[model],count=templatesOnly?(far?160:48):entries.filter(q=>q.model===model).length
  low=far;solid=finish();windows=finish();marks=finish();decals=finish()
  const key=(model>=10?40:0)+(k.eco?20:0)+2*model+Number(far)
  const stored=library?.shapes[key]
  if(!stored)park(...spec,model)
  const tint=new T.InstancedBufferAttribute(new Float32Array(count*4),4).setUsage(T.DynamicDrawUsage)
  const lamps=new T.InstancedBufferAttribute(new Float32Array(count*4),4).setUsage(T.DynamicDrawUsage)
  const travel=new T.InstancedBufferAttribute(new Float32Array(count*4),4).setUsage(T.DynamicDrawUsage)
  const parts=[]
  const forms=[]
  function addMesh(part,material){
   const index=forms.length
   const ref=stored?.[index]
   if(stored){
    forms.push(ref)
    if(!ref)return
    const geo=new T.BufferGeometry()
    for(const [name,a] of Object.entries(ref.attributes)){
     if(a.data?.isInstancedInterleavedBuffer)continue
     if(a.isInstancedBufferAttribute){
       geo.setAttribute(name,name==='mcTravel'?travel:name==='lamps'?lamps:tint)
     }else geo.setAttribute(name,new T.BufferAttribute(a.array,a.itemSize,a.normalized))
    }
    geo.setIndex(new T.BufferAttribute(ref.index.array,1))
    geo.boundingSphere=ref.boundingSphere.clone()
    return instance(geo,part,material)
   }
   if(!part.p.length){forms.push(null);return}
   form(model,part)
   const geo=new T.BufferGeometry()
   const attr=(key,ar,n=3)=>{
    if(ar.length*3!==part.p.length*n)throw Error(spec[3]+' invalid vertex stream '+key)
    geo.setAttribute(key,new T.Float32BufferAttribute(ar,n))
   }
   attr('position',part.p)
   if(part!==decals)geo.setAttribute('mcTravel',travel)
   if(part===marks){attr('mcShade',part.uv,4);geo.setAttribute('lamps',lamps)}
   else if(part===decals){attr('uv',part.uv,2);geo.setAttribute('lamps',lamps)}
   else{
    attr('color',part.uv);attr('axle',part.axle,2);attr('mcFinish',part.f,4)
    geo.setAttribute('lamps',lamps);geo.setAttribute('coatSpin',tint)
   }
   if(!far&&part===solid)compactFaces(part.idx,geo.attributes.position.array)
   geo.setIndex(part.idx)
   if(part!==marks)geo.computeVertexNormals()
   if(!far&&part===solid&&model!==6&&model<12)joinPanels(geo)
   geo.computeBoundingSphere()
   forms.push(geo)
   instance(geo,part,material)
  }
  function instance(geo,part,material){
   const mesh=new T.InstancedMesh(geo,material,count)
   mesh.name=material.name+' / '+spec[3]+(far?' distant':'')
   if(still)mesh.userData.staticFleet=true
   mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
   mesh.frustumCulled=false
   mesh.receiveShadow=part!==marks
   mesh.matrixAutoUpdate=false
   if(part===marks)mesh.renderOrder=-2
   if(!far&&part===solid)k.actorLight?.car(mesh)
   mesh.count=0;mesh.visible=false;parts.push(mesh);group.add(mesh)
  }
  addMesh(solid,bodyMat);addMesh(windows,glassMat);addMesh(marks,contactMat);addMesh(decals,signs)
  if(library&&!stored&&model<9)library.shapes[key]=forms
  // The private minivan has the same wheelbase ratio as the premium
  // SUV. Scale this trim to the exact surveyed parking/contact envelope.
  const fit=model===10?new T.Vector3(patterns[0][1]/spec[1],patterns[0][2]/spec[2],patterns[0][0]/spec[0]):null
  const placement=new T.Matrix4()
  let impressions
  return {parts,tint,lamps,n:0,put(q){
   if(this.n>=count)return
   const i=this.n++
   const dents=q.reaction?.dents
   if(dents?.length&&!impressions)impressions=impactSheet(parts,count,spec)
   impressions?.put(i,dents)
   const outfit=q.parkLook,color=outfit?.paint??q.tint
   tint.setXYZW(i,color.r,color.g,color.b,q.spin)
   if(q.model===4&&q.serial===undefined)q.serial=[8,14,15][Math.floor(q.spin*6.57)%3]
   if(q.package===undefined)q.package=(model===6?0:model===5?.312:model===4?.31:1)*Math.sin(q.spin*13.87+q.plate*5.27)
   // Keep one compact instance stream. Brake and turn flags use the
   // integral part, the fractional channels carry chassis pitch and lock.
   // An extra integer flags a held brake without changing fract(),
   // the parking sentinel or the brake light threshold in the shader.
   const signal=q.brake===1&&q.speed===0?2:q.brake
   // Integer two lights both turn signals. The fractional component
   // continues to carry the physical steering angle independently.
   lamps.setXYZW(i,q.active?signal+.12+(q.dive||0)*10:q.waiting?.12:q.worker?-3:q.loading?-2:-1,outfit?.serial??q.serial??q.plate,outfit?.trim??q.package,
     (q.flash??(q.reaction?.hazard||q.loading?2:q.active?q.signal||0:0))+(q.active?q.steer||0:0))
   const bed=templatesOnly&&(q.reaction?.chassis||window.parts.carBed(k,q))
   if(bed)travel.array.set(bed.load,i*4)
   let matrix=bed?bed.matrix:q.matrix
   const sized=outfit?.fit||(q.model===0&&fit)
   if(sized){
     matrix=placement.copy(matrix).scale(sized)
     matrix.elements[13]+=(sized.y-1)*.145
   }
   for(const part of parts)part.setMatrixAt(i,matrix)
  },commit(){
   impressions?.commit()
   for(const part of parts){
    part.visible=this.n>0;part.count=this.n
    if(this.n)part.instanceMatrix.needsUpdate=true
   }
   if(this.n)tint.needsUpdate=lamps.needsUpdate=travel.needsUpdate=true
   this.n=0
  }}
 }
 // The colour pass keeps the original order, including transparent
 // panes. Only while writing a static reflection do we clip commuters
 // out of mixed parked+moving batches. This clears the shop walls behind
 // them without paying for another instance stream or a shader variant.
 if(still)for(const mat of [bodyMat,glassMat,contactMat,signs]){
   const key=mat.customProgramCacheKey(),before=mat.onBeforeCompile
   mat.customProgramCacheKey=()=>key+'/street-cache'
   mat.onBeforeCompile=function(sh,renderer){
     before.call(this,sh,renderer)
     sh.uniforms.mcStill=still
     sh.vertexShader='uniform bool mcStill;\n'+sh.vertexShader.replace(/void\s+main\s*\(\s*\)\s*\{/,
       head=>head+'\nif(mcStill&&lamps.x>=0.){gl_Position=vec4(2.,2.,2.,1.);return;}\n')
   }
 }
 const batches=patterns.map((spec,i)=>[makeBatch(i,false),makeBatch(i,true)])
 // Small exception set from the December CSCL / roadbed audit. Sample the
 // actual assigned body extent at five longitudinal stations on both sides.
 const offCurb=new Set(['1827/-15210','-6792/8','-8522/1324','-32490/-166196','-25817/-106863','-23587/-88932','6131/-19787','-14492/-12857','-29334/-172989','-29293/-172781','-25137/-90369','15888/-1886','15737/-7519','15220/-7420','14071/-7199','14559/-1632','5817/-5606','10904/-1830','6246/-5690','17208/-1036','-21301/-105978','7051/-1102','6880/1005','-3841/-103917','-1345/2644','945/3069','7280/17751','4208/3694','2925/3449'])
 if(templatesOnly)return {
  patterns,
  validParking(q){
   if(offCurb.has(Math.round(q.x*10)+'/'+Math.round(q.z*10)))return false
   return window.parts.carBed(k,q)?.valid!==false
  },
  put(q,near){batches[q.parkLook?.body??q.shell??q.model][near?0:1].put(q)},
  warmImpact,
  commit(runtime){exposure(runtime||k);if(runtime?.playerCar?.active)warmImpact(runtime);for(const pair of batches){pair[0].commit();pair[1].commit()}},
  destroy(){
   for(const pair of batches)for(const b of pair)for(const mesh of b.parts){
    k.actorLight?.removeCar(mesh)
    group.remove(mesh);mesh.dispose();mesh.geometry.dispose()
   }
   retired=true
   if(variants)for(const mat of variants)mat.dispose()
   for(const mat of [bodyMat,glassMat,contactMat,signs])mat.dispose()
   atlas.dispose();portraits.dispose()
   if(library&&--library.users===0&&k.shared.fleetForms===library)delete k.shared.fleetForms
  }
 }
 // A lightweight, immutable sun caster. Moving traffic has ground contact
 // only, so no passing car can be permanently baked into the street.
 const statics=entries.filter(q=>!q.active)
 const shadow=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial({colorWrite:false,depthWrite:false}),statics.length*2)
 shadow.name=name+'Parked sun casters'
 shadow.castShadow=true;shadow.renderOrder=999
 let id=0
 for(const q of statics){
  const bulk=q.model===6||q.model===5
  const shelf=bulk?1.0:.84
  const height=q.height-shelf
  const transform=(w,h,d,y,z)=>new T.Matrix4().makeRotationY(-q.angle).setPosition(q.x,0,q.z)
   .multiply(new T.Matrix4().makeTranslation(0,y-.145,z)).scale(new T.Vector3(w,h,d))
  shadow.setMatrixAt(id++,transform(q.width-.12,shelf-.18,q.len-.19,shelf*.5+.09,0))
  shadow.setMatrixAt(id++,transform(q.width-(bulk?.11:.31),height,q.len*(bulk?.806:.543),shelf+height*.5,q.len*.069))
 }
 shadow.computeBoundingSphere();group.add(shadow)
 const fr=new T.Frustum(),pv=new T.Matrix4(),sph=new T.Sphere()
 const eye=k.eye||new T.Vector3()
 function update(){
  const cam=k.camera
  if(cam){
   cam.updateMatrixWorld(true)
   fr.setFromProjectionMatrix(pv.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
  }
  for(const q of entries){
   const dx=q.x-eye.x,dz=q.z-eye.z,d2=dx*dx+dz*dz
   if(d2>220*220)continue
   // Skip vehicles on parallel streets screened by continuous buildings.
   if(d2>55*55&&abs(dx)>19&&abs(dz)>18){
     let hidden=false
     for(let p=.2;p<1;p+=.2){
      const x=eye.x+p*dx,z=eye.z+p*dz
      if(abs(x)<139&&z>-306&&z<126&&zSt.every(a=>abs(x-a)>12)&&xSt.every(a=>abs(z-a)>14)){hidden=true;break}
     }
     if(hidden)continue
   }
   sph.center.set(q.x,(k.sohoGrade||0)+q.height*.5-.145,q.z);sph.radius=q.len*.72
   // Match city traffic on a scheduled rear frame. Between those
   // frames only the active camera contributes to these batches.
   if(cam&&!fr.intersectsSphere(sph)&&!(d2<95*95&&k.playerCar?.mirror?.intersectsSphere(sph)))continue
   q.near=d2<(q.near?49:43)**2
   batches[q.model][q.near?0:1].put(q)
  }
  for(const pair of batches){pair[0].commit();pair[1].commit()}
 }
 let last=null
 update()
 k.animate((time)=>{
  cabinClock.value=time
  exposure(k)
  const dt=last===null?0:max(0,min(.1,time-last));last=time
  drive(time,dt)
  update()
 })
}
