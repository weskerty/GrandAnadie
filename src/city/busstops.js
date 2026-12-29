'use strict'
// Build a coherent street furniture batch for the active survey cell. Local
// +Z faces the curb and +X looks towards oncoming buses. See research/busstops.md.
;(()=>{
 const {sin,cos,abs,min,max,sqrt,PI,round,floor,hypot}=Math
 const H=PI/2,TAU=2*PI
 let lookup
 async function survey(){
  const r=await fetch('data/busstops.bin')
  if(!r.ok)throw Error('busstops.bin '+r.status)
  return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).json()
 }
 function canvas(T,w,h,draw,streamed=false){
  const sheet=document.createElement('canvas')
  sheet.width=w;sheet.height=h
  const c=sheet.getContext('2d',streamed?{willReadFrequently:true}:undefined)
  draw(c,w,h)
  let map
  if(streamed){
   // Finish the lettering at build time. First sight of a dense stop
   // otherwise flushes up to eleven timetables in one WebGL draw.
   // Match the canvas origin, mip chain and sRGB interpolation.
   const data=c.getImageData(0,0,w,h).data
   return printed(T,data.buffer,w,h)
  }else map=new T.CanvasTexture(sheet)
  map.anisotropy=4;map.colorSpace=T.SRGBColorSpace;return map
 }
 function printed(T,buffer,w,h){
  const map=new T.DataTexture(new Uint8Array(buffer),w,h)
  map.flipY=true;map.generateMipmaps=true
  map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter
  map.anisotropy=4;map.colorSpace=T.SRGBColorSpace;map.needsUpdate=true
  return map
 }
 const ink='#102134',blue='#123f90',paper='#f8f7ed'
 function text(c,str,x,y,size,w,color=paper,bold=700,font='Arial'){
  c.fillStyle=color;c.font=bold+' '+size+'px '+font;c.fillText(str,x,y,w)
 }
 function rect(c,col,...q){c.fillStyle=col;c.fillRect(...q)}
 function dot(c,col,x,y,r){
  c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=col;c.fill()
 }
 function bus(c,x,y,s){
  c.save();c.translate(x,y);c.scale(s,s)
  c.fillStyle=paper;c.beginPath();c.roundRect(-48,-46,96,90,16);c.fill()
  rect(c,blue,-39,-24,78,34);rect(c,blue,-22,-39,44,7)
  for(const k of [-1,1]){
   dot(c,blue,k*31,27,7);rect(c,paper,k*32-7,38,14,17)
   rect(c,paper,k*54-4,-18,8,19)
  }
  c.restore()
 }
 function poster(c,i){
  // Fictional city campaigns. All are drawn into a single 1k sheet.
  c.save();c.translate(i*256,0)
  const grad=c.createLinearGradient(7,0,249,512)
  grad.addColorStop(0,['#f45733','#153753','#9bcfd6','#231856'][i])
  grad.addColorStop(1,['#fe9e42','#199f87','#fbf5b1','#733179'][i])
  rect(c,grad,0,0,256,512)
  c.textAlign='left'
  if(i===0){
   rect(c,ink,0,160,256,262)
   for(let t=0;t<19;t++){
    const j=6+t*13
    rect(c,'#edcf92',j,172,9,226)
    rect(c,ink,j,172+(t*47)%146,9,98)
   }
   dot(c,'#db392e',144,288,74);dot(c,paper,142,288,29);dot(c,ink,142,288,6)
   text(c,'Jazz',15,96,97,219,ink,700,'Georgia')
   text(c,'IN THE PARK',18,136,31,220,ink)
   text(c,'FREE SUMMER CONCERTS',15,461,18,218,ink)
   text(c,'HARLEM   /   NEW YORK CITY',15,486,14,218,ink)
  }else if(i===1){
   dot(c,'#ffbd4b',151,257,80)
   for(let j=0;j<22;j++){
    const h=50+Math.pow(sin(j*2.5),4)*92
    rect(c,ink,j*12,393-h,13,h)
    if(j%4===0)rect(c,ink,j*12+4,373-h,2,30)
    for(let i=0;i<6;i++)if((i+j)%3===0)rect(c,'#e5dbb7',j*12+4,409-h+i*7,4,3)
   }
   for(let j=0;j<7;j++)rect(c,'#bdd8d4',j*33,394+j%3*8,24,2)
   text(c,'On the',15,72,57,221,paper,400,'Georgia')
   text(c,'Hudson',15,134,63,221,paper,700,'Georgia')
   text(c,'SUNSET   /   FREE WALKS',18,466,17,218)
   text(c,'M A N H A T T A N',19,490,16,219)
  }else if(i===2){
   for(let j=0;j<11;j++){
    const x=j*24+8,y=244+sin(7.7*j)*64,r=35+j%3*6
    rect(c,'#253727',x-3,y,7,368-y)
    dot(c,['#2f5b38','#447949','#779931'][j%3],x,y,r)
   }
   rect(c,'#40753b',0,355,256,77);rect(c,'#23442c',0,414,256,100)
   text(c,'City trees.',12,70,52,226,ink)
   text(c,'Cool streets.',12,117,48,226,ink)
   text(c,'HELP WATER A TREE',14,458,20,227)
   text(c,'NEW YORK   /   GREEN BLOCKS',14,485,14,227)
  }else{
   for(let j=0;j<14;j++){
    const x=(j*79)%256,y=166+(j*38)%221
    dot(c,j%2?'#ffb049':'#f45370',x,y,59-j*2)
    dot(c,'#522775',x-12,y-8,35-j*2)
   }
   text(c,'After hours',12,78,60,231,paper,700,'Georgia')
   text(c,'THE GALLERY DISTRICT',15,123,20,227)
   text(c,'LATE NIGHTS IN CHELSEA',14,462,18,229)
   text(c,'THURSDAYS    6 TO 10 PM',14,488,15,225)
  }
  c.restore()
 }
 function sheet(c){
  for(let i=0;i<4;i++)poster(c,i)
  rect(c,paper,0,512,256,256);dot(c,blue,128,640,119)
  bus(c,85,618,1.07)
  c.strokeStyle=paper;c.lineWidth=8;c.beginPath();c.arc(175,635,23,.22,4.55);c.stroke()
  dot(c,paper,173,589,9);rect(c,paper,170,601,8,31);rect(c,paper,176,612,20,7);rect(c,paper,175,626,24,8)
  c.beginPath();c.moveTo(195,628);c.lineTo(204,648);c.lineTo(214,645);c.stroke()
  c.textAlign='center'
  rect(c,'#ad2625',26,678,204,43);text(c,'NO STANDING',128,708,26,171)
  text(c,'BUS STOP',128,743,14,104)
  // Information panel beside the stop-specific guide. No guessed
  // timetables or route geography. The guide is printed by directory().
  rect(c,paper,264,520,178,473);rect(c,blue,264,520,178,66)
  text(c,'New York City',353,550,22,152)
  text(c,'Local bus',353,575,18,147)
  for(const [i,a,b] of [[0,'Check the route','and destination'],[1,'Let riders off','before boarding'],[2,'Pay as you board','on local buses'],[3,'Request your stop','before arriving']]){
   const y=629+86*i
   rect(c,'#babbb4',276,y+46,154,2)
   dot(c,blue,286,y-4,11);text(c,String(i+1),286,y+1,14,16)
   text(c,a,364,y,17,120,ink);text(c,b,364,y+20,16,121,ink,400)
  }
  rect(c,ink,264,949,178,44);text(c,'Bus information',353,979,19,158)
  // Brushed stainless stock in the unused region beside the guide.
  for(let i=0;i<460;i++){
   const n=round(221+9*sin(i*7)+5*cos(i*3.17)+22*cos(i*.013))
   rect(c,'rgb('+n+','+n+','+n+')',451,525+i,373,1)
  }
  rect(c,blue,6,780,244,162);bus(c,127,856,1.13)
  rect(c,'white',840,539,165,172)
  rect(c,'#233547',848,756,135,198)
  for(let i=0;i<26;i++)rect(c,'#8b949a',850,758+i*7,131,2)
 }
 const title=s=>s.toLowerCase().replace(/\b[a-z]/g,m=>m.toUpperCase()).replace(/\bLtd\b/g,'LTD').replace('Laguardia','LaGuardia').replace('Ny Botanical','NY Botanical')
 function label(c,row,catalog,hdr=false){
  const [name,id,indices]=row,lines=indices.map(i=>catalog[i]).filter(Boolean)
  const street=name.replace(/\//g,' & ').replace(/ AVE\b/g,' AV')
  c.textAlign='center';rect(c,'#e9e9e3',0,0,384,256)
  if(hdr){
   rect(c,'#26353d',0,0,384,67)
   text(c,street,192,48,38,355)
   rect(c,blue,0,70,384,62)
   text(c,lines.length?lines.slice(0,4).map(m=>m[0]).join('   '):'BUS STOP',192,116,42,366)
   if(id)text(c,'STOP  '+id,192,189,40,344,ink)
   text(c,'BUS  INFORMATION',192,230,23,345,ink)
   return
  }
  c.save();c.scale(1,.858)
  const n=lines.length,dy=204/n
  for(let i=0;i<n;i++){
   let [r,to]=lines[i]
   const color=serviceColor(r)
   rect(c,color,0,i*dy,134,dy-2)
   const size=min(88,dy*.72)
   text(c,r.replace('BX','Bx'),65,(i+.5)*dy+size*.36,size,123)
   const dest=title(to),y=(i+.5)*dy
   if(dy>70&&dest.length>11&&dest.includes(' ')){
    const mid=dest.indexOf(' ',floor(dest.length*.33))
    if(mid>0){text(c,dest.slice(0,mid),258,y-5,min(41,dy*.41),235,ink);text(c,dest.slice(mid+1),258,y+35,min(42,dy*.41),235,ink)}
    else text(c,dest,258,y+15,43,235,ink)
   }else text(c,dest,258,y+min(25,.23*dy),min(71,dy*.65),234,ink)
   rect(c,'#444842',0,(i+1)*dy-3,384,3)
  }
  rect(c,'#222929',0,205,384,51);text(c,street,192,240,31,359)
  c.restore()
  rect(c,paper,0,221,384,35);text(c,'STOP   '+id,192,249,29,358,ink)
 }
 const serviceColor=r=>r.endsWith('+')?'#007da9':/^(BM|BXM|QM|X|SIM)/.test(r)?'#126d42':blue
 // Same little atlas as the flags. Use the six-digit code from the survey;
 // where DOT has no matched MTA pole the panel remains street-only.
 // https://app.prod.obanyc.com/help/finding-a-stop-code/
 function directory(c,[name,id,indices],catalog){
  const lines=indices.map(i=>catalog[i]).filter(Boolean)
  c.save();c.translate(384,0);c.textAlign='center'
  rect(c,paper,0,0,96,256);rect(c,blue,0,0,96,23)
  text(c,'Bus routes',48,17,14,84)
  if(!lines.length){
   rect(c,blue,8,69,80,89);bus(c,48,113,.56)
  }else{
   const dy=min(47,167/lines.length)
   for(let i=0;i<lines.length;i++){
    const [r,to]=lines[i],y=29+i*dy
    rect(c,'#c5c6be',6,y+dy-2,84,1)
    if(lines.length<=5){
     rect(c,serviceColor(r),7,y,45,dy*.47)
     text(c,r.replace('BX','Bx'),29,y+dy*.38,min(16,dy*.42),39)
     text(c,title(to),48,y+dy*.82,min(14,dy*.32),83,ink)
    }else{
     rect(c,serviceColor(r),6,y,31,dy-3)
     text(c,r.replace('BX','Bx'),21,y+dy*.65,min(13,dy*.61),27)
     text(c,title(to),64,y+dy*.65,min(12,dy*.60),49,ink)
    }
   }
  }
  rect(c,'#91ce45',0,200,96,56)
  text(c,id?'Stop code':'Bus stop',48,218,14,84,ink)
  text(c,String(id||name),48,244,id?23:12,83,ink)
  c.restore()
 }
 function printRows(c,w,h,boards,routes){
  c.scale(w/480,h/256)
  for(const [data,header] of boards){
   label(c,data,routes,header);directory(c,data,routes);c.translate(0,256)
  }
 }
 // Share fonts, drawing commands and full-resolution RGBA transfer with
 // the fallback. Only the route rows change from one block to the next.
 if(typeof window==='undefined'){
  let routes
  self.onmessage=({data})=>{
    if(data.routes){routes=data.routes;return}
    const {boards,w,h}=data,at=performance.now(),height=h*boards.length
    const sheet=new OffscreenCanvas(w,height)
    const c=sheet.getContext('2d',{willReadFrequently:true})
    printRows(c,w,h,boards,routes)
    const pixels=c.getImageData(0,0,w,height).data.buffer
    sheet.width=1
    self.postMessage({pixels,ms:performance.now()-at},[pixels])
  }
  return
 }
 window.CityBusStops=function CityBusStops(k){
  const {T}=k,eco=!!k.eco
  let routes=[],cells={},shelters={},loaded=false,disposed=false,atlas,metal,glass
  const active=new Map(),colors=new Map(),Y=(x,z)=>k.height&&window.CityTransverse&&z< -6700&&z> -7400?
    window.CityTransverse.ground(k.height,x,z):k.height?.(x,z)||0
  function init(){
   if(metal)return
   atlas=canvas(T,1024,1024,sheet)
   metal=new T.MeshStandardMaterial({map:atlas,roughness:.455,metalness:.225,vertexColors:true})
   glass=new T.MeshStandardMaterial({color:0x719fa5,roughness:.135,metalness:.12,transparent:true,depthWrite:false,side:T.DoubleSide,opacity:.128})
   glass.forceSinglePass=true
   glass.onBeforeCompile=sh=>{
    const vars='varying vec3 stopWorld;varying vec2 paneUV;varying float paneWidth;\n'
    sh.vertexShader=vars+sh.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
      stopWorld=(modelMatrix*vec4(transformed,1.)).xyz;
      paneWidth=uv.y<.5?.90:2.45;
      paneUV=vec2(uv.x,uv.y<.5?uv.y/.49:(uv.y-.51)/.49);`)
    sh.fragmentShader=vars+sh.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
      vec3 toward=normalize(vViewPosition);
      vec3 reflected=reflect(-toward,normal)*mat3(viewMatrix);
      float rim=pow(1.-abs(dot(normal,toward)),3.);
      vec2 edgeUV=min(paneUV,1.-paneUV);
      float edge=1.-smoothstep(.001,.012,min(edgeUV.x,edgeUV.y));
      float dirt=.095*(1.-smoothstep(.0,.156,paneUV.y));
      // Screen-printed white frit on the glass itself. Fade the tiny
      // roundels as they shrink below a pixel. No second layer to flicker.
      vec2 mm=vec2(0.,2.06*(paneUV.y-.427));
      mm.x=mod(paneUV.x*paneWidth+.046,.092)-.046;
      float px=clamp(fwidth(mm.y),.001,.07);
      float mark=(1.-smoothstep(.017-px,.017+px,length(mm)))*(1.-smoothstep(.019,.07,px));
      diffuseColor.a+=.285*rim+.24*edge+dirt+.57*mark;
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.73,.79,.77),mark);
      totalEmissiveRadiance+=gaReflectDistrict(stopWorld,reflected,.425)*vec3(.182,.226,.238)*(.8+rim)+.15*mark;`)
    if(k.probes?.install&&!eco)k.probes.install(sh)
    else sh.fragmentShader='vec3 gaReflectDistrict(vec3 p,vec3 ray,float b){return mix(vec3(.07),vec3(.48,.66,.88),smoothstep(-.2,.64,ray.y));}\n'+sh.fragmentShader
   }
  }
  const ready=(lookup??=survey()).then(data=>{
   if(disposed)return
   ;[routes,cells,shelters]=data;loaded=true
   if(k.height&&window.CityTransverse?.stopCells)cells=window.CityTransverse.stopCells(routes,cells)
   if(k.height&&window.SohoTraffic?.stopCells)cells=window.SohoTraffic.stopCells(routes,cells)
   for(const s of active.values())build(s)
  }).catch(e=>{
   console.warn('Bus stop survey unavailable',e)
   if(!loaded&&!disposed){loaded=true;for(const s of active.values())build(s)}
  })
  const printing=new Map()
  const paint={done:0,aborted:0,failed:0,workerPeak:0}
  let printer=null,running=null,sync=typeof OffscreenCanvas==='undefined'||typeof Worker==='undefined'||new URLSearchParams(location.search).has('syncStops')
  function paintNow(job){
   const {w,h,boards}=job
   return canvas(T,w,h*boards.length,c=>printRows(c,w,h,boards,routes),k.streamPaint)
  }
  function completed({data}){
   const job=running
   running=null
   if(!job)return
   paint.workerPeak=max(paint.workerPeak,data.ms)
   if(printing.delete(job.state)){
    paint.done++
    job.show(printed(T,data.pixels,job.w,job.h*job.boards.length))
    job.done()
   }
   pump()
  }
  function fallback(e){
   e?.preventDefault?.()
   sync=true;paint.failed++
   printer?.terminate();printer=null;running=null
   for(const [state,job] of printing){
    printing.delete(state)
    job.show(paintNow(job));job.done()
   }
  }
  function pump(){
   if(running||!printing.size)return
   try{
    if(!printer){
      printer=new Worker('city/busstops.js')
      printer.onmessage=completed;printer.onerror=printer.onmessageerror=fallback
      printer.postMessage({routes})
    }
    // A quick reversal drops the queued rows before the worker paints
    // them. A reply for a dropped tile never reaches a newer group.
    running=printing.values().next().value
    const {boards,w,h}=running
    printer.postMessage({boards,w,h})
   }catch{fallback()}
  }
  function flags(job){
   if(sync||!k.streamPaint)return job.show(paintNow(job))
   job.finished=new Promise(resolve=>{job.done=resolve})
   printing.set(job.state,job)
   pump()
  }
  function settle(){
   if(printing.size)return Promise.all([...printing.values()].map(q=>q.finished))
  }
  function build(state){
   const {id,group,stops}=state,blocks=[]
   const poles=(cells[id]||[]).filter(([a,b])=>{
    const x=.01*a,z=.01*b
    if(window.CityTransverse?.mask?.(x,z))return true
    if(k.docks?.blocked(x,z,.5)||k.shared?.cityRamp?.(x,z,0))return false
    const cover=window.Landmarks
    if(window.ReservoirMask?.(x,z)||cover?.riverside?.maskFurniture?.(x,z,'lamp')||cover?.viaduct?.maskFurniture?.(x,z,'lamp'))return false
    return true
   })
   const count=stops.length+poles.reduce((n,p)=>n+Math.ceil(p[5].length/6),0)
   if(!count)return
   init()
   const batch=()=>({pos:[],col:[],uv:[],idx:[]}),A=batch(),G=batch(),D=batch()
   const blank=[911,626,1,1],white=0xffffff
   let X,Z,C,S,y,seed,slot=0
   const base=(x,z,angle)=>{
    X=x;Z=z;C=cos(angle);S=sin(angle);y=Y(x,z)
    seed=(Math.imul(round(100*x),21719)^Math.imul(round(100*z),12907))>>>0
   }
   const world=(x,z)=>[X+C*x+S*z,Z-S*x+C*z]
   const ground=(x,z)=>Y(...world(x,z))-y
   function vertex(batch,x,h,z,u,v,col){
    if(!colors.has(col))colors.set(col,new T.Color(col))
    const {r,g,b}=colors.get(col)
    batch.pos.push(X+x*C+z*S,y+h,Z-x*S+z*C)
    batch.col.push(r,g,b);batch.uv.push(u,v)
   }
   function quad(dst,a,b,c,d,col=white,uv=blank){
    const i=dst.pos.length/3,[l,t,w,h]=uv,scale=dst===D?1:1/1024
    const u=l*scale,v=1-t*scale,U=(l+w)*scale,V=1-(t+h)*scale
    vertex(dst,...a,u,V,col);vertex(dst,...b,U,V,col);vertex(dst,...c,U,v,col);vertex(dst,...d,u,v,col)
    dst.idx.push(i,i+1,i+2,i,i+2,i+3)
   }
   function face(x,h,z,w,d,rot,uv,dst=A,col=white){
    const u=cos(rot)*w/2,v=-sin(rot)*w/2
    quad(dst,[x-u,h-d/2,z-v],[x+u,h-d/2,z+v],[x+u,h+d/2,z+v],[x-u,h+d/2,z-v],col,uv)
   }
   function box(x,h,z,w,l,d,col){
    const grain=col===steel?[454,528,367,448]:blank
    const a=x-w/2,b=x+w/2,m=h-l/2,n=h+l/2,r=z-d/2,s=z+d/2
    quad(A,[a,m,s],[b,m,s],[b,n,s],[a,n,s],col,grain)
    quad(A,[b,m,r],[a,m,r],[a,n,r],[b,n,r],col,grain)
    quad(A,[a,m,r],[a,m,s],[a,n,s],[a,n,r],col,grain)
    quad(A,[b,m,s],[b,m,r],[b,n,r],[b,n,s],col,grain)
    quad(A,[a,n,s],[b,n,s],[b,n,r],[a,n,r],col,grain)
    quad(A,[a,m,r],[b,m,r],[b,m,s],[a,m,s],col,grain)
   }
   function post(x,z,lo,hi,r,col,n=8){
    for(let i=0;i<n;i++){
     const a=TAU*i/n,b=TAU*(i+1)/n,X=x+cos(a)*r,Z=z+sin(a)*r,U=x+cos(b)*r,V=z+sin(b)*r
     quad(A,[U,lo,V],[X,lo,Z],[X,hi,Z],[U,hi,V],col)
    }
   }
   function barrier(dx,dz,w,d){
    const [x,z]=world(dx,dz)
    blocks.push([x,z,C,S,w/2,d/2])
   }
   const boards=[]
   const steel=0xb4bcbe,trim=0xd7d8d3,dark=0x303940,grey=0x637077,green=0x203b33
   function ticket(data,shelter){
    boards.push([data,shelter])
    const t=slot++
    return [.0048,(t+.011)/count,.7904,.978/count]
   }
   const guide=uv=>[.805,uv[1],.19,uv[3]]
   function pole([a,b,t,name,id,r]){
    base(.01*a,.01*b,.0001*t)
    const panels=Math.ceil(r.length/6),cap=Math.ceil(r.length/panels)
    const h=.204+.121*cap,top=2.227+h*panels,Y=top+.387,Z=-.424
    post(0,0,-.063,Y+.011,.049,green)
    post(0,0,-.019,.189,.075,dark)
    post(0,0,.153,.179,.082,grey)
    box(0,1.409,0,.216,.69,.214,green)
    for(let s of [-1,1]){
     box(0,1.404+s*.343,0,.23,.041,.232,grey)
    }
    // Keep both faces completely clear of the support tube. Busy express
    // stops stack a second panel so every verified service is displayed.
    for(let i=0;i<panels;i++){
     const y=top-(i+.5)*h,uv=ticket([name,id,r.slice(i*cap,(i+1)*cap)],false)
     box(0,y,Z,.069,h-.003,.725,dark)
     for(let s of [-1,1]){
      face(s*.037,y,Z,.714,h-.014,s*H,[uv[0],uv[1],uv[2],uv[3]*.855],D)
      if(!i)face(s*.115,1.408,0,.18,.612,s*H,guide(uv),D)
      if(i===panels-1)face(0,1.408,s*.115,.18,.612,s<0?PI:0,guide(uv),D)
     }
    }
    for(let s of [-1,1]){
     const n=eco?14:28,R=.342
     const x=s*.052,point=i=>[x,Y+R*sin(TAU*i/n),Z-s*R*cos(TAU*i/n)]
     const j=A.pos.length/3
     for(let i=0;i<n;i++){
      const t=TAU*i/n
      vertex(A,...point(i),(.125+.122*cos(t)),.375+.122*sin(t),white)
      if(i>=2)A.idx.push(j,j+i-1,j+i)
     }
     if(s===1)for(let i=0;i<n;i++){
      const u=point(i),v=point(i+1)
      quad(A,v,u,[-.052,u[1],u[2]],[-.052,v[1],v[2]],steel)
     }
    }
    for(let h of [2.239,top-.017,Y]){
     if(h!==Y)box(0,h,Z,.081,.022,.733,grey)
     box(0,h,-.043,.068,.039,.188,grey)
    }
    if(!eco){
     for(let h of [.795,1.05,1.793,2.14])post(0,0,h,h+.023,.053,steel)
     for(let s of [-1,1])for(let t of [-1,1]){
      box(s*.102,1.408,t*.102,.022,.661,.022,steel)
      box(s*.057,.111,t*.057,.031,.036,.031,grey)
     }
     // Attach both number cards and the roundel to the same steel spine.
     for(let h of [2.239,top-.017,Y])post(0,0,h-.027,h+.027,.056,grey)
    }
    barrier(0,0,.214,.214)
   }
   function shelter([x,z,,angle,street]){
    base(x,z,angle)
    const row=shelters[round(100*x)+'/'+round(100*z)]||[String(street||'Bus stop').toUpperCase(),0,[]]
    const board=ticket(row,true)
    // Plumb, grade-fitted legs. Keep the bench horizontal below the
    // passenger positions already authored in the seating layer.
    function leg(x,z,w,d,top){
     const bottom=ground(x,z)-.055
     box(x,(top+bottom)/2,z,w,top-bottom,d,steel)
     box(x,bottom+.128,z,w+.034,.254,d+.034,grey)
     if(!eco)box(x,bottom+.066,z,w+.071,.023,d+.076,dark)
    }
    const back=-.565,top=2.548
    for(const u of [-1.859,.733,1.828]){
     leg(u,back,.103,.133,top)
     if(!eco){
      box(u,1.47,back+.073,.063,2.087,.012,trim)
      box(u,2.542,-.015,.102,.106,1.226,grey)
     }
    }
    for(const u of [-1.414,.306]){
     leg(u,-.198,.071,.301,.453)
     // Two welded returns carry the back rail, independently of the glass.
     box(u,.657,-.495,.058,.598,.035,grey)
     box(u,.388,-.369,.062,.049,.268,grey)
    }
    box(-.554,.877,-.46,2.189,.142,.061,steel)
    if(!eco){
     for(let j=0;j<5;j++)box(-.554,.471,-.391+j*.099,2.163,.064,.089,steel)
     for(let j=0;j<4;j++){
      const u=-1.591+j*.692
      for(let v of [-.353,-.031])post(u,v,.405,.669,.021,grey,6)
      box(u,.657,-.192,.046,.036,.349,grey)
      box(u,.679,-.192,.032,.012,.317,trim)
     }
     box(-.554,.406,-.203,2.036,.066,.252,dark)
     box(-.554,.953,-.457,2.189,.009,.064,trim)
     box(-.554,.829,-.427,2.131,.011,.009,grey)
     box(-.554,.488,.008,2.147,.008,.012,trim)
     for(const u of [-1.414,.306]){
      face(u,.883,-.425,.027,.026,0,blank,A,grey)
      face(u,.883,-.421,.014,.013,0,blank,A,dark)
     }
    }else box(-.554,.451,-.198,2.163,.104,.47,steel)
    // Rain cap, skylight, sun screen and continuous inboard light strip.
    for(let s of [-1,1]){
     box(0,2.628,s*.644,4.122,.173,.102,steel)
     box(s*1.997,2.626,0,.122,.169,1.182,steel)
     box(0,2.706,s*.659,4.128,.02,.091,trim)
     box(0,2.542,s*.645,4.119,.026,.119,dark)
    }
    box(0,2.614,0,3.866,.049,1.184,grey)
    if(!eco){
     for(let j=0;j<3;j++)box(-1.392+j*1.389,2.646,0,1.311,.016,1.089,0x9eb9bc)
     box(-.551,2.563,.29,2.323,.071,.113,grey)
     box(-.551,2.522,.29,2.226,.018,.076,0xf3f2df)
     face(2.063,2.595,-.07,.381,.091,H,[849,759,132,186])
    }
    // Floating clear back panel, ceramic safety markings and clamps.
    // Each width gets one half of the UV strip for the frit shader.
    for(const [u,w] of [[-.562,2.45],[1.254,.90]]){
     face(u,1.327,back,w,2.06,0,[0,u<0?0:522.24,1024,501.76],G)
     for(let h of [.29,2.369])box(u,h,back,w+.052,.042,.069,steel)
     if(!eco){
      for(let s of [-1,1])for(let h of [.572,2.101]){
       box(u+s*(w/2-.023),h,back,.083,.054,.064,grey)
       box(u+s*(w/2-.023),h,back+.033,.023,.024,.009,trim)
      }
     }
    }
    box(-.562,1.312,back,2.508,.028,.067,steel)
    // Slim advertising cabinet for tight sidewalks. Leave 3 ft to the
    // curb per https://www.nycstreetdesign.info/furniture/bus-stop-shelter
    // Front edge includes the steel cap. Use the smallest fit if the
    // neighbouring tile isn't measured yet. Keep the seat and bay fixed.
    const clear=d=>[1.702,1.804,1.908].every(u=>(k.world?.measure?.(...world(u,d+.94))??-1)>=-.06)
    const front=clear(.543)?.543:clear(.222)?.222:clear(.115)?.115:.047
    const depth=front-back,mid=(front+back)*.5,w=depth-.113,h=min(2.102,w*2.12)
    box(1.804,1.348,mid,.152,2.264,depth-.037,dark)
    leg(1.804,mid,.105,depth*.545,.264)
    const ix=seed%4
    for(let s of [-1,1]){
     const end=mid+(depth-.049)*.5*s
     face(1.804+.081*s,1.345,mid,w,h,s*H,[2+256*((ix+(s>0?1:0))%4),2,252,508])
     box(1.804,1.35,end,.185,2.291,.049,steel)
     box(1.804,1.348+1.104*s,mid,.173,.054,depth-.102,steel)
     if(!eco){
      for(let j=0;j<5;j++)box(1.804,1.35+.478*(j-2),end+s*.024,.084,.029,.009,trim)
      const X=1.804+.082*s
      if(h<1.96){
       face(X,1.345-h/2-.144,mid,w*.75,.158,s*H,[849,759,132,186])
       face(X,2.286,mid,w*.902,.018,s*H,blank,A,steel)
      }
      face(X,1.354+h/2,mid,w,.013,s*H,blank,A,trim)
      face(X,1.336-h/2,mid,w,.013,s*H,blank,A,grey)
     }
    }
    // Stop name and route strip appear on the fascia and timetable.
    const slice=(v,h)=>[board[0],board[1]+board[3]*v,board[2],board[3]*h]
    for(let s of [-1,1])face(0,2.622,.699*s,1.859,.13,s<0?PI:0,slice(.006,.246),D)
    // Preserve headroom where the uphill end of the shelter stands
    // substantially higher than the measured midpoint.
    const rise=max(ground(-1.93,.557),ground(-1.22,.557))
    const drop=max(.19,min(.414,2.518-rise-2.06)),center=2.518-drop*.5
    box(-1.578,center,.557,.699,drop,.104,0x1b4166)
    for(let i of [-1,1])box(-1.578+.231*i,2.547,.557,.036,.11,.041,dark)
    face(-1.578,center,.616,drop*1.544,drop-.027,0,[8,782,240,157])
    box(.745,1.482,-.49,.467,.795,.109,grey)
    face(.745,1.702,-.43,.444,.294,0,board,D)
    face(.635,1.32,-.43,.213,.437,0,guide(board),D)
    face(.855,1.32,-.43,.213,.437,0,[265,521,176,471])
    box(.745,1.546,-.431,.463,.011,.018,trim)
    if(row[2].length)face(-1.578,center,.498,.658,min(.228,drop-.023),PI,slice(.28,.227),D)
    barrier(0,back,3.83,.135)
    barrier(1.804,mid,.185,depth)
    barrier(-.554,-.198,2.163,.482)
   }
   for(const q of poles)pole(q)
   for(const q of stops)shelter(q)
   function finish(batch,mat,title,shadow){
    if(!batch.idx.length)return
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(batch.pos,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(batch.uv,2))
    if(batch!==G){
     g.setAttribute('color',new T.Float32BufferAttribute(batch.col,3))
    }
    g.setIndex(batch.idx);g.computeVertexNormals();g.computeBoundingSphere()
    const mesh=new T.Mesh(g,mat)
    mesh.name='RAIL stops · '+title;mesh.receiveShadow=true;mesh.castShadow=shadow
    mesh.matrixAutoUpdate=false;state.meshes.push(mesh)
   }
   const h=min(eco?96:192,floor(4096/count))
   state.signs=new T.MeshStandardMaterial({roughness:.57})
   finish(A,metal,'Steel and signs',true)
   finish(D,state.signs,'Route flags',false)
   finish(G,glass,'Laminated glass',false)
   flags({state,boards,w:eco?240:400,h,show(map){
    state.signs.map=map;state.poles=poles;state.blocks=blocks
    group.add(...state.meshes)
    if(k.streamPaint)k.shadowDirty=true
   }})
  }
  function tile(id,records,group,lod){
   if(lod||disposed||!records)return records
   const stops=records.filter(q=>q[2]==='shelter')
   if(!stops.length&&loaded&&!cells[id])return records
   if(active.has(group))dispose(group)
   const state={id,group,stops,blocks:[],meshes:[]}
   active.set(group,state)
   if(loaded)build(state)
   return stops.length?records.filter(q=>q[2]!=='shelter'):records
  }
  function dispose(group){
   if(!group){
    disposed=true
    for(const q of active.keys())dispose(q)
    printer?.terminate();printer=null;running=null
    atlas?.dispose();metal?.dispose();glass?.dispose();return
   }
   const t=active.get(group)
   if(!t)return
   active.delete(group)
   const job=printing.get(t)
   if(job){printing.delete(t);paint.aborted++;job.done()}
   for(const mesh of t.meshes){group.remove(mesh);mesh.geometry.dispose()}
   if(t.signs){t.signs.map?.dispose();if(k.retire)k.retire(t.signs);else t.signs.dispose()}
  }
  function collide(x,z,r=.19){
   // The front and open waiting bay stay accessible.
   for(const t of active.values())for(const [a,b,C,S,w,d] of t.blocks){
    const dx=x-a,dz=z-b
    if(abs(dx)>w+d+r||abs(dz)>w+d+r)continue
    const u=dx*C-dz*S,v=dx*S+dz*C
    const i=w+r-abs(u),j=d+r-abs(v)
    if(i<=0||j<=0)continue
    if(i<j){const step=u>=0?i:-i;x+=C*step;z-=S*step}
    else{const step=v>=0?j:-j;x+=S*step;z+=C*step}
   }
   return [x,z]
  }
  // The walking and driving solvers use the same posts, benches and
  // panels. No collision before the mesh is attached or after eviction.
  const noBoxes=Object.freeze([])
  function boxes(x,z,r=18){
   let result=null
   for(const t of active.values()){
    if(!t.blocks.length||t.group.visible===false)continue
    if(!t.barriers){
     let x0=Infinity,z0=Infinity,x1=-Infinity,z1=-Infinity
     t.barriers=t.blocks.map(([X,Z,C,S,w,d])=>{
       x0=min(x0,X-w-d);z0=min(z0,Z-w-d);x1=max(x1,X+w+d);z1=max(z1,Z+w+d)
       return {x:X,z:Z,dx:C,dz:-S,len:w*2,width:d*2,part:w===d?'post':'shelter'}
     })
     t.x0=x0;t.x1=x1;t.z0=z0;t.z1=z1
    }
    if(t.x0>x+r||t.x1<x-r||t.z0>z+r||t.z1<z-r)continue
    for(const b of t.barriers){
     const a=x-b.x,c=z-b.z
     const u=max(0,abs(a*b.dx+c*b.dz)-b.len*.5),v=max(0,abs(c*b.dx-a*b.dz)-b.width*.5)
     if(u*u+v*v<=r*r)(result??=[]).push(b)
    }
   }
   return result||noBoxes
  }
  return {ready,tile,dispose,collide,boxes,active,settle,paint,get pending(){return printing.size}}
 }
})()
