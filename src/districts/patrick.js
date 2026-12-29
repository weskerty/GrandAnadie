;(()=>{
'use strict'
// Local +Z is the Fifth Avenue (west) elevation. +X faces East 50th.
const pi=Math.PI,tau=2*pi,{sin,cos,min,max,abs,sqrt}=Math
const stone=0xd7d1c6,white=0xe6e2d9,dove=0xaba9a3,shade=0x686b68,slate=0x434751
const copper=0x76978a,black=0x191d20,gold=0xb09050,bronze=0x45352b,brass=0x907254
const front=58.60,towerX=12.48,stage=41.45,spire=57.91,tip=100.43
// Texture preparation shares the streaming budget. A cancelled build
// never publishes a half-finished stone or wood sheet to the next visit.
function prepare(k,cache,slot,make){
 if(cache[slot])return
 const material=make()
 k.phases(function publish(){cache[slot]=material})
}
function paintRows(k,g,pixels,rows,draw){
 for(let start=0;start<pixels.height;start+=rows)k.phases(function paintStripe(){
   const end=min(pixels.height,start+rows)
   draw(start,end)
   if(end===pixels.height)g.putImageData(pixels,0,0)
 })
}
function ashlar(k){
 const T=k.T,r=k.rng(1879),map=k.tex(384,384,(g,w,h)=>{
   const rows=11,cols=5,delta=Array.from({length:rows*cols},()=>r()*17)
   const pixels=g.createImageData(w,h),a=pixels.data
   const wave=Array.from({length:h},(_,y)=>sin(y*.081)),grain=Array.from({length:w},(_,x)=>sin(x*.08))
   paintRows(k,g,pixels,12,(start,end)=>{
    for(let y=start;y<end;y++){
     const v=y*rows/h,index=Math.floor(v),shift=index%2*.5
     const waveY=wave[y],row=index*cols,jointY=v%1*h/rows
     for(let x=0;x<w;x++){
       const u=x*cols/w+shift
       const joint=min(u%1*w/cols,jointY)
       const stain=2.3*sin(x*.13+waveY)+2.5*sin(y*.24+grain[x])
       const grit=delta[row+Math.floor(u)%cols]+r()*11+stain
       const c=191+grit+(joint<.84?-43:joint<1.74?21:0)
       const i=(y*w+x)*4
       a[i]=c+4;a[i+1]=c+3;a[i+2]=c;a[i+3]=255
     }
    }
   })
 },true)
 map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.setScalar(1/4.8)
 return new T.MeshStandardMaterial({map,roughness:.8})
}
// Painted leadwork at the smaller scales. All patterns are generated here.
function leadwork(k,round,n){
 const T=k.T,r=k.rng(1949+n)
 const map=k.tex(round?512:320,512,(g,w,h)=>{
   const colors=['#1c2834','#223147','#30415b','#43455d','#233143','#445668','#2a4353','#762b2d','#26304e','#867c60','#30555a','#3a4a66','#302b2f']
   function line(x,y,X,Y,b,c){
      g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.strokeStyle=c;g.lineWidth=b;g.stroke()
   }
   function rim(x,y,R,b,c){
      g.beginPath();g.arc(x,y,R,0,tau);g.lineWidth=b;g.strokeStyle=c;g.stroke()
   }
   g.fillStyle='#141920';g.fillRect(0,0,w,h)
   const cell=round?11:14
   for(let y=0;y<=h+cell;y+=cell){
      for(let x=(Math.floor(y/cell)%2?0:cell);x<w+cell;x+=cell*2){
        g.fillStyle=colors[Math.floor(r()*(round?colors.length:7))]
        g.beginPath();g.moveTo(x-cell+1,y);g.lineTo(x,y-cell+.8);g.lineTo(x+cell-1,y);g.lineTo(x,y+cell-.8);g.closePath();g.fill()
      }
   }
   const paint='#b9b6ac',bright='#e1dfd2',cast='#474748'
   function rosette(x,y,R,count){
     rim(x,y,R,8,cast);rim(x,y,R,4,paint)
     for(let i=0;i<count;i++){
        const a=i*tau/count
        g.beginPath();g.ellipse(x+cos(a)*R*.56,y+sin(a)*R*.56,R*.37,R*.26,a,0,tau)
        g.strokeStyle=paint;g.lineWidth=3;g.stroke()
     }
     rim(x,y,R*.23,3,bright)
   }
   if(round){
     for(let j=0;j<16;j++){
        const a=tau*j/16
        g.save();g.translate(256,256);g.rotate(a)
        for(let s of [-1,1]){
          g.beginPath();g.moveTo(53,0);g.bezierCurveTo(90,0,97,36*s,163,26*s)
          g.bezierCurveTo(223,23*s,208,5*s,241,0)
          g.strokeStyle=cast;g.lineWidth=7;g.stroke();g.strokeStyle=paint;g.lineWidth=4;g.stroke()
        }
        rosette(171,0,24,5)
        g.restore()
     }
     rosette(256,256,54,8)
     for(let R of [48,59,233,242,249])rim(256,256,R,4,paint)
   }else{
     const base=192,col=w/n
     for(let j=0;j<n;j++){
        const x=j*col
        line(x,base,x,h,11,cast);line(x,base,x,h,5,paint)
        for(let s of [-1,1]){
           const x0=x+(s===1?col:0)
           g.beginPath();g.moveTo(x0,base);g.quadraticCurveTo(x0,base-38,x+col*.5,base-71)
           g.strokeStyle=cast;g.lineWidth=11;g.stroke();g.strokeStyle=paint;g.lineWidth=5;g.stroke()
        }
        rosette(x+col/2,base-25,min(col*.29,20),4)
        for(let j=0;j<6;j++)line(x,base+52*j,x+col,base+52*j,2,'#818182')
     }
     rosette(w/2,80,58,8)
     for(let s of [-1,1])rosette(w/2+s*89,103,30,5)
   }
 })
 return new T.MeshStandardMaterial({map,roughness:.23,metalness:.24,emissiveMap:map,emissive:0x777777,side:T.DoubleSide})
}
// The west portal, belfry and facets of each spire receive separate
// throws. Keep the inner chapel surfaces on their own light sources.
const westElevation=`
  float x=abs(nxStone.x),h=nxStone.y,z=nxStone.z;
  float offset=min(abs(x-7.637),abs(x-16.86));
  offset=min(offset,abs(x-4.826));
  float throwWidth=.636+.118*abs(h-4.426);
  float spot=exp2(-1.361*pow(offset/throwWidth,2.));
  float tower=1.-smoothstep(4.873,7.292,abs(x-12.48));
  float key=max(.0,dot(nxNormal,vec3(.288,-.448,.846)));
  float edge=max(.0,dot(nxNormal,vec3(-.742,-.448,.456)));
  float mask=smoothstep(44.4,57.71,z);
  float low=(.196+.646*spot)/(1.+.076*abs(h-5.364));
  float rose=.133+.316/(1.+.093*abs(h-21.42));
  low=mix(low,rose,smoothstep(11.1,20.36,h));
  float high=.238+.364/(1.+.162*abs(h-41.336));
  high+=.204/(1.+.062*abs(h-58.113));
  float lamps=mix(low*mask,high*tower,smoothstep(35.93,43.82,h));
  lamps+=.074*smoothstep(16.,23.,x)*(1.-smoothstep(11.,36.,h));
  vec3 hue=mix(vec3(1.116,.923,.686),vec3(.966,.961,1.043),smoothstep(20.,66.,h));
  nxLamp=diffuseColor.rgb*hue*lamps*(.147+.764*key+.377*edge);
`
function westStone(k){
 if(!k.night)return {stone,white,dove}
 const mat=color=>k.night.wash(k.mat(color,.82).clone(),'St Patrick west',westElevation)
 return {stone:mat(stone),white:mat(white),dove:mat(dove)}
}
// The portal orders, buttress courses and stair share one palette. Fine
// mineral bands and runoff follow the local marble blocks, with worn edges
// along the nosings and softer light inside the recessed arches.
function portalPalette(k){
 const t=k.shared.patrick,T=k.T
 if(t.exterior)return t.exterior
 const basis=k.frame().clone().invert()
 const stone=new T.MeshStandardMaterial({color:0xe0d7ca,roughness:.736,map:t.marble.map})
 stone.name='Fifth Avenue portal • marble'
 stone.onBeforeCompile=s=>{
    s.uniforms.westLocal={value:basis}
    const vary='varying vec3 stonePoint,stonePlane;\n'
    s.vertexShader=vary+'uniform mat4 westLocal;\n'+s.vertexShader.replace('#include <project_vertex>',`
       stonePoint=(westLocal*vec4(position,1.)).xyz;
       stonePlane=mat3(westLocal)*normal;
       #include <project_vertex>`)
    s.fragmentShader=vary+`
       float cathedralNoise(vec2 p){
          vec2 f=fract(p),c=floor(p);
          float a=dot(vec2(5.414,26.779),c);
          vec4 r=fract(sin(a+vec4(0.,5.414,26.779,32.193))*4968.51);
          f=f*f*(3.-2.*f);
          return mix(mix(r.x,r.y,f.x),mix(r.z,r.w,f.x),f.y);
       }
       `+s.fragmentShader.replace('#include <map_fragment>',`
       {
          vec3 n=abs(normalize(stonePlane)),p=stonePoint;
          bool curb=p.z>70.;
          bool tread=p.y<1.254;
          vec2 uv=n.z>n.x?p.xy:p.zy;
          if(n.y>.69)uv=p.xz;
          float a=abs(p.x),grain=texture2D(map,uv*.296).g;
          vec2 cell=uv/(tread?vec2(2.437,.914):vec2(1.385,.547));
          cell.x+=.5*mod(floor(cell.y),2.);
          float tone=fract(sin(dot(floor(cell),vec2(13.752,1.867)))*842.7);
          vec2 q=uv+vec2(tone*113.89);
          float calcite=cathedralNoise(q*vec2(2.05,3.52));
          float soot=cathedralNoise(uv*vec2(24.,.87));
          float b=cathedralNoise(uv*vec2(10.57,3.5)+calcite*.928);
          float seam=1.-smoothstep(.002,.035+max(fwidth(uv).x,fwidth(uv).y),abs(b-.484));
          float mottled=1.+(grain-.615)*.75+(calcite-.5)*.185+(b-.5)*.106-.089*seam;
          vec3 tint=vec3(1.);
          if(curb){
             float rough=texture2D(map,uv*1.915).b;
             mottled*=.55+.788*(rough-.51)+.839*(b-.5);
             tint=vec3(.918,.858,.773);
          }else{
             vec2 fw=fwidth(cell)+vec2(.0001);
             vec2 d=abs(fract(cell+.5)-.5);
             vec2 joint=(1.-smoothstep(vec2(.0008),vec2(.005,.009)+fw*.61,d))*(1.-smoothstep(.026,.17,fw));
             if(tread&&p.z>63.628)joint=vec2(0.);
             mottled*=(.926+.128*tone)*(1.-.375*max(joint.x,joint.y));
             if(tread){
                float cross=abs(sin(p.x*.372));
                float age=cathedralNoise(uv*vec2(2.14,5.881));
                float worn=.891-.194*age+.141*cross+.092*soot;
                float stain=1.-smoothstep(.019,.264,p.y+.024);
                worn*=.73+.27*smoothstep(0.,.457,p.z-58.88-.382*max(.0,a-2.31));
                tint=vec3(.668,.64,.607)*worn*(1.-.213*stain)*(.84+.16*n.y);
             }else{
                float foot=1.-smoothstep(1.243,2.354,p.y);
                float trace=.354+.512*soot+.218*calcite;
                float rain=trace*foot;
                tint=vec3(.968,.963,.941)*(1.-.288*rain);
                float portal=min(abs(p.x),abs(a-12.48));
                float shade=(1.-smoothstep(.228,2.57,p.z-58.6))
                  *(1.-smoothstep(4.2,5.19,portal))*(1.-smoothstep(8.,18.,p.y));
                tint*=1.-.418*shade;
                tint*=.935+.068*soot;
             }
          }
          diffuseColor.rgb*=tint*mottled;
       }`)
 }
 k.night?.wash(stone,'cathedral portal',westElevation)
 const brass=new T.MeshStandardMaterial({color:0xb39360,roughness:.297,metalness:.486,emissive:0x301c0d,emissiveIntensity:.28})
 const door=new T.MeshStandardMaterial({color:0x584337,roughness:.423,metalness:.356})
 const glass=new T.MeshStandardMaterial({color:0x7c9199,roughness:.087,metalness:.386,side:T.DoubleSide,depthWrite:false,transparent:true,opacity:.396})
 glass.userData.noShadow=true
 glass.onBeforeCompile=s=>{
    window.CityLocalGlass?.(k,s,true)
    s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
       {
          vec3 N=inverseTransformDirection(normal,viewMatrix),E=normalize(vViewPosition)*mat3(viewMatrix);
          vec3 R=reflect(-E,N),W=cameraPosition-vViewPosition*mat3(viewMatrix);
          float edge=pow(max(0.,1.-abs(dot(E,N))),3.);
          vec3 sky=mix(vec3(.621,.815,.998),vec3(.068,.142,.286),max(0.,R.y));
          vec3 env=mix(vec3(.061,.048,.053),sky,smoothstep(.08,.38,R.y));
          #ifdef CITY_LOCAL_GLASS
            vec2 slope=vec2(dot(R.xz,vec2(N.z,-N.x)),R.y)/max(.1,dot(N,R));
            env=mirrorVista(W,N,slope,sky,env,.87);
          #endif
          outgoingLight=env*.834+outgoingLight*.139;
          diffuseColor.a=.327+.438*edge;
       }
       #include <opaque_fragment>`)
 }
 return t.exterior={stone,brass,door,glass}
}
function atelier(k,lod){
 const T=k.T,near=lod===0,far=lod===2,cache=k.shared.patrick||={}
 const finishes=cache.finishes??=westStone(k)
 const {stone,white,dove}=finishes
 const marble=near?cache.marble:stone
 if(near)k.night?.wash(marble,'St Patrick west',westElevation)
 const lancets=far?black:(cache.nave??=leadwork(k,false,3)),choir=near?(cache.choir??=leadwork(k,false,5)):lancets,rose=far?black:(cache.rose??=leadwork(k,true,0))
 if(k.night&&!far){
   k.night.tint(lancets,'lantern',1.027)
   k.night.tint(choir,'lantern',1.096)
   k.night.tint(rose,'lantern',1.293)
 }
 const {box,plane,rod}=k
 // k.add immediately copies local data into static batches. Refill a
 // small set of indexed fans during construction instead of allocating
 // BufferGeometry, typed arrays and normals per voussoir or roof tile.
 const fans=new Map(),ridges=new Map(),spires=new Map(),placement=new T.Matrix4()
 function patch(p,m,coords){
    const n=p.length,uv=!!coords||m===marble&&near,key=2*n+Number(uv)
    let g=fans.get(key)
    if(!g){
      const i=[]
      for(let j=1;j<n-1;j++)i.push(0,j,j+1)
      g=new T.BufferGeometry()
      g.setIndex(i);g.setAttribute('position',new T.Float32BufferAttribute(new Float32Array(n*3),3))
      if(uv)g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(n*2),2))
      fans.set(key,g)
    }
    const a=g.attributes
    for(let j=0;j<n;j++){
       const v=p[j]
       a.position.setXYZ(j,v[0],v[1],v[2])
       if(uv){const u=coords?coords[j]:v;a.uv.setXY(j,u[0],u[1])}
    }
    g.computeVertexNormals();k.add(g,m)
 }
 // Custom profiles keep tall lancets and spire ornament inexpensive.
 function ridge(points,z,w,m,depth=.0){
   // These hundreds of profiles have only a few possible cross sections.
   // The kit copies a profile immediately, so keep one topology per size
   // and update only its positions and normals for each successive arch.
   const stride=depth?3:2,key=2*points.length+Number(!!depth)
   let g=ridges.get(key)
   if(!g){
      g=new T.BufferGeometry()
      const idx=[]
      for(let i=1;i<points.length;i++){
         const q=i*stride
         if(depth)idx.push(q-3,q,q+2,q-3,q+2,q-1,q-1,q+2,q+1,q-1,q+1,q-2)
         else idx.push(q-2,q,q+1,q-2,q+1,q-1)
      }
      g.setIndex(idx)
      g.setAttribute('position',new T.Float32BufferAttribute(points.length*stride*3,3))
      ridges.set(key,g)
   }
   const p=g.attributes.position
   for(let i=0;i<points.length;i++){
      const [x,y]=points[i],a=points[max(0,i-1)],b=points[min(i+1,points.length-1)]
      const t=Math.atan2(b[1]-a[1],b[0]-a[0]),dx=sin(t)*w/2,dy=-cos(t)*w/2
      const q=i*stride
      p.setXYZ(q,x+dx,y+dy,z);p.setXYZ(q+1,x-dx,y-dy,z)
      if(depth)p.setXYZ(q+2,x,y,z+depth)
   }
   g.computeVertexNormals();k.add(g,m)
 }
 function pointed(x,y,w,h,count=near?10:4){
    const p=[]
    for(let i=-count;i<=count;i++){
       const v=1-abs(i/count)
       p.push([x+Math.sign(i)*w*.5*(1-.17*v-.83*v*v),y+h*(1.19*v-.19*v*v)])
    }
    return p
 }
 function facet(x,y,z,w,h,m,ry=0){
    k.group(x,0,z,ry,()=>patch([[-w/2,y,0],[w/2,y,0],[0,y+h,0]],m))
 }
 function dart(x,y,z,w,h,mat=white,sections=4){
    let g=spires.get(sections)
    if(!g){g=new T.ConeGeometry(.6,1,sections,1,true,pi/sections);spires.set(sections,g)}
    k.add(g,mat,placement.makeScale(w,h,w).setPosition(x,y+h/2,z))
 }
 function pinnacle(x,y,z,w,h,fine=false){
    if(far){dart(x,y,z,w*1.4,h,stone);return}
    if(!near&&!fine){dart(x,y,z,w,h,stone);return}
    box(x,y+.21*h,z,w,.42*h,w,marble)
    box(x,y+.413*h,z,w*1.22,h*.055,w*1.22,white)
    dart(x,y+.44*h,z,w*1.2,h*.56)
    if(fine&&near){
       box(x,y+.09*h,z,1.15*w,.08*h,1.15*w,dove)
       box(x,y+.90*h,z,.29*w,.038*h,.29*w,white)
       for(let s of [-1,1]){
          dart(x+s*w*.45,y+.38*h,z+w*.44,w*.29,h*.34)
          plane(x+s*w*.19,y+.25*h,z+w*.51,.22*w,.18*h,shade)
       }
    }
 }
 function roseWindow(x,y,z,r,detail){
    k.add(new T.CircleGeometry(r,near?(detail?56:20):18).translate(x,y,z),rose)
    if(!far){
       const ring=(R,w,d,m,count=near&&detail?50:16)=>k.add(new T.RingGeometry(R-w/2,R+w/2,count).translate(x,y,z+d),m)
       ring(r,.41,.026,dove);ring(r+.1,.13,.06,white)
       if(near&&detail){
          ring(r-.14,.076,.052,stone)
          ring(.24*r,.12,.088,white)
          for(let i=0;i<16;i++){
             const a=tau*i/16
             for(let s of [-1,1]){
                const p=[]
                for(let j=0;j<=12;j++){
                   const t=j/12,d=r*(.23+.73*t),amp=r*s*(.112*sin(pi*t)**1.5+.016)
                   p.push([x+cos(a)*d-sin(a)*amp,y+sin(a)*d+cos(a)*amp])
                }
                ridge(p,z+.061,.088,stone,.053)
             }
             const cx=x+.764*r*cos(a),cy=y+.764*r*sin(a)
             k.add(new T.RingGeometry(.083*r,.104*r,12).translate(cx,cy,z+.12),white)
          }
       }
    }
 }
 function lancet(x,y,z,w,h,mat=lancets,rich=false){
    const rise=min(h*.47,w*.89),spring=y+h-rise,p=pointed(x,spring,w,rise,near?(rich?9:w<1.5?3:6):3)
    const q=[[x-w*.5,y],[x+w*.5,y],...p.reverse()]
    patch(q.map(([a,b])=>[a,b,z]),mat,q.map(([a,b])=>[(a-x)/w+.5,b===y?0:.625+.375*(b-spring)/rise]))
    if(!near&&!rich)return
    const t=w*.038
    if(near&&w<1.4&&!rich){
       ridge(p,z+.017,t*1.8,dove)
       plane(x,y,z+.015,w+t,.074,stone)
       return
    }
    ridge(p,z+.01,t*2,dove);ridge(p,z+.026,t,white,t*.48)
    if(near){
       for(let s of [-1,1])box(x+s*(w*.5+t*.25),y+(spring-y)*.5,z+.012,t*1.52,spring-y,.19,marble)
       box(x,y,z,w+t*3,.14,.29,stone)
       if(rich){
          for(let j=1;j<4;j++)box(x+(j/4-.5)*w,(y+spring)*.5,z+.095,.078,spring-y,.092,stone)
          for(let s of [-1,1])ridge(pointed(x+s*w*.241,spring-.25,w*.456,rise*.52),z+.08,.135,white,.05)
          roseWindow(x,spring+rise*.59,z+.096,w*.176,false)
       }
    }
 }
 function cross(x,y,z,h){
    box(x,y+h*.5,z,h*.095,h,h*.095,bronze)
    box(x,y+h*.68,z,h*.62,h*.09,h*.10,bronze)
    if(near)for(let d of [-1,0,1])box(x+d*h*.301,y+(d===0?.903:.68)*h,z,.133*h,.141*h,.142*h,gold,0,0,.785)
 }
 function gable(x,y,z,w,h,rich=false){
    facet(x,y,z,w,h,marble)
    const outline=[[x-w*.5,y],[x,y+h],[x+w*.5,y]]
    ridge(outline,z+.055,w*.038,dove)
    if(!far)ridge(outline,z+.081,w*.022,white,.17)
    if(!near||!rich)return
    ridge(outline.map(([x,y])=>[x,y-w*.041]),z+.063,.15,white,.08)
    for(let s of [-1,1])for(let j=1;j<=10;j++){
       const f=j/11
       box(x+s*(.5*w*f+.103),y+h*(1-f)+.181,z+.13,.29,.391,.25,stone,0,0,.55*s)
    }
 }
 const exterior=near?portalPalette(k):{}
 return {T,near,far,marble,patch,ridge,pointed,facet,dart,pinnacle,roseWindow,lancet,choir,cross,gable,lancets,rose,finishes,exterior}
}

function westDoors(k,c){
 const {stone,white,dove}=c.finishes
 if(!c.far)for(const side of [-1,1]){
   k.night?.light(side*3.828,5.15,front+4.009,0xffdeac,.917,'wash')
   k.night?.light(side*towerX,4.756,front+3.852,0xffdda1,1.169,'wash')
 }
 const {near,far,T,marble,pointed,patch,ridge,pinnacle,gable,lancet,roseWindow}=c,{box,plane}=k
 // Small relief and inscription atlas. All six plaques are in historical
 // order, viewed from the avenue. Lettering and tooling are interpretive.
 function fittings(){
    const t=k.shared.patrick,T=k.T
    if(t.work)return t.work
    const map=k.tex(512,512,g=>{
       const r=k.rng(19491225)
       const rect=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(x,y,w,h)}
       const oval=(x,y,u,v,a,fill)=>{g.beginPath();g.ellipse(x,y,u,v,a,0,tau);g.fillStyle=fill;g.fill()}
       const names=['KATERI TEKAKWITHA','ISAAC JOGUES','SAINT JOSEPH','ELIZABETH ANN SETON','FRANCES X. CABRINI','SAINT PATRICK']
       g.textAlign='center'
       for(let i=0;i<8;i++){
          const x=(i%2)*256,y=Math.floor(i/2)*52
          rect(x,y,256,52,'#392821');rect(x+4,y+4,248,44,'#b59663');rect(x+6,y+6,244,40,'#493726')
          for(let j=0;j<200;j++)rect(x+r()*256,y+r()*52,r()*3,r()*2,j%2?'#dab2702a':'#1f130b47')
          g.font='bold 18px Georgia'
          g.fillStyle='#e1c087'
          g.fillText(names[i]||(i===6?'SAINT PATRICK’S':'CATHEDRAL'),x+128,y+32,225)
       }
       for(let i=0;i<2;i++){
          const x=i*256
          const d=g.createLinearGradient(x,0,x+256,0)
          d.addColorStop(0,'#261d17');d.addColorStop(.25,i?'#6c5637':'#4e402f')
          d.addColorStop(.68,i?'#5b4731':'#2e241a');d.addColorStop(1,'#291e15')
          rect(x,208,256,304,d)
          for(let j=0;j<1700;j++)rect(x+r()*256,208+r()*304,r()*3,r()*5,j%4?'#130f081b':'#e8d8aa30')
          for(let a of [12,29])for(let c of ['#1d130e','#b3976a']){
             g.strokeStyle=c;g.lineWidth=c==='#1d130e'?6:2
             g.strokeRect(x+a,208+a,256-a*2,304-a*2)
          }
          for(let s of [-1,1])for(let j=0;j<5;j++){
             const v=i?360:243+59*j
             for(let n=0;n<8;n++){
                const a=tau*n/8+j*.21,r=i?41:10
                const X=i?x+128+r*cos(a):x+128+96*s+r*cos(a),Y=v+r*sin(a)
                oval(X+1,Y+2,r*.84,r*.296,a,'#221814')
                oval(X,Y,r*.814,r*.236,a,'#8b744d')
                oval(X-1,Y-2,r*.66,r*.089,a,'#c8a970')
             }
             if(i)break
          }
       }
    })
    return t.work=new T.MeshStandardMaterial({map,roughness:.413,metalness:.282})
 }
 function scroll(x,y,z,w,h,i){
    const [u,v,W,H]=i<8?[(i%2)*256,Math.floor(i/2)*52,256,52]:[(i-8)*256,208,256,304]
    const p=(u+3)/512,q=(u+W-3)/512,r=1-(v+3)/512,t=1-(v+H-3)/512
    patch([[x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z]],fittings(),[[p,t],[q,t],[q,r],[p,r]])
 }
 function votive(x,y,z,w,h,m,gesture=0){
    // Robes gathered at the waist, flaring into deep alternating folds.
    if(w<.43){
       const turn=(a,b,A,B)=>k.rod(x+a*w,y+b*h,z+.079*w,x+A*w,y+B*h,z+.184*w,.068*w,m,5)
       k.add(new T.CylinderGeometry(w*.338,w*.509,h*.691,8,1,false).scale(1,1,.74).translate(x,y+h*.36,z),m)
       k.add(new T.SphereGeometry(w*.196,7,4).scale(1,1.286,1).translate(x+w*.029*sin(gesture),y+h*.81,z+.019),m)
       for(let s of [-1,1]){
          turn(s*.302,.66,s*.368,.427)
          turn(s*.368,.427,s*.008,.547+s*.027*cos(gesture))
          box(x+s*.132*w,y+h*.287,z+.312*w,w*.053,h*.472,.046,m,0,0,s*.107)
       }
       k.add(new T.RingGeometry(.241*w,.298*w,12).translate(x,y+h*.826,z-.036),brass)
       return
    }
    const g=new T.BufferGeometry(),p=[],ix=[]
    const levels=[[.013,.48,.39],[.32,.36,.21],[.49,.28,.17],[.675,.442,.275],[.736,.404,.212],[.781,.126,.113]]
    for(let [j,[b,a,d]] of levels.entries())for(let i=0;i<16;i++){
       const t=(i-.5)*pi/8,fold=i%2?1:.72+.18*b
       p.push(x+w*(a*fold*sin(t)+.024*cos(7*b+gesture)),y+h*b,z+w*(d*fold*cos(t)-.02))
       if(j){
          const q=j*16+i,l=j*16+(i+1)%16
          ix.push(q-16,l-16,l,q-16,l,q)
       }
    }
    g.setIndex(ix);g.setAttribute('position',new T.Float32BufferAttribute(p,3));k.add(g,m)
    const head=(gesture%3)*.047
    k.add(new T.SphereGeometry(w*.169,8,6).scale(.96,1.35,1).translate(x+w*head,y+h*.836,z+w*.097),m)
    if(w<.64?gesture===5:gesture%2===0){
       k.add(new T.ConeGeometry(.246*w,h*.157,6).translate(x+w*head,y+h*.956,z+w*.042),m)
       k.add(new T.RingGeometry(.273*w,.309*w,16).translate(x,y+h*.843,z-.023),brass)
    }else{
       k.add(new T.SphereGeometry(w*.23,8,5).scale(1,1.57,.84).translate(x+w*head,y+h*.813,z-w*.024),m)
    }
    for(let s of [-1,1]){
       const j=gesture%3===1?.606:.505
       k.rod(x+s*.303*w,y+h*.687,z,x+s*.377*w,y+h*.451,z+.154*w,.151*w,m,6)
       k.rod(x+s*.377*w,y+h*.451,z+.154*w,x+s*.033*w,y+h*(j+s*.035),z+.325*w,.099*w,m,6)
       k.rod(x+s*.235*w,y+h*.724,z+.126*w,x+s*.06*w,y+h*.633,z+.26*w,.042*w,m,4)
    }
    if(w<.64){
       const u=x+w*head,v=y+h*.842,b=z+w*.097,tone=0xb1905e
       // A cast profile, parted locks, a fold of collar and sleeves.
       for(const s of [-1,1]){
          box(u+s*w*.064,v+h*.035,b+w*.155,w*.06,h*.011,w*.035,0x513827,0,0,s*.18)
          k.rod(u+w*s*.043,v+h*.059,b+w*.16,u+w*s*.116,v+h*.049,b+w*.109,w*.014,tone,4)
          k.rod(u+w*s*.138,v+h*.087,b,u+w*s*.162,v-h*.054,b-w*.016,w*.049,0x65492f,5)
          k.rod(x+w*s*.23,y+h*.733,z+w*.159,x+w*s*.024,y+h*.638,z+w*.304,w*.031,tone,4)
          for(let j=0;j<2;j++)k.rod(x+s*(.047+j*.107)*w,y+h*.446,z+w*.196,x+s*(.086+j*.151)*w,y+h*.057,z+w*.335,w*.015,0xb89051,4)
       }
       box(u,v+.012,b+w*.158,.019,.046,.018,tone)
       box(u,v-h*.024,b+w*.146,.041,.009,.013,0x573520)
       box(x,y+h*.592,z+w*.314,.052,.169,.035,tone)
       box(x,y+h*.64,z+w*.318,.121,.035,.04,tone)
       if(gesture===1||gesture===5)k.rod(x+w*.392,y+.021,z+w*.339,x+w*.392,y+h*.938,z+w*.339,.013,brass,5)
    }
    box(x,y+.012,z,.968*w,.079,.42*w,m)
 }
 function bronzeDoors(){
    const y=1.23,z=.251
    box(0,6.71,.137,3.71,.91,.25,black)
    for(let s of [-1,1]){
       k.group(1.736*s,0,.492,-s*1.503,()=>k.group(-1.736*s,0,-.492,0,()=>{
       const x=.862*s
       box(x,y+2.52,z+.144,1.687,5.044,.15,bronze)
       for(let n=0;n<3;n++){
          const b=y+.15+n*1.62
          box(x,b+.73,z+.214,1.31,1.458,.086,0x292523)
          for(let t of [-1,1]){
             box(x+t*.59,b+.735,z+.29,.338,1.421,.085,bronze)
             box(x+t*.42,b+.72,z+.35,.029,1.375,.042,brass)
             box(x+t*.75,b+.72,z+.35,.031,1.42,.042,brass)
             for(let j=0;j<4;j++)box(x+t*.59,b+.14+j*.36,z+.349,.102,.102,.054,0x645035,0,0,pi*.25)
          }
          box(x,b+.01,z+.307,1.512,.076,.074,0x65533c)
          box(x,b+1.45,z+.315,1.512,.059,.068,brass)
          const id=n+(s>0?3:0)
          scroll(x,b+.735,z+.262,.853,1.36,8)
          votive(x,b+.135,z+.34,.555,1.08,0x957347,id)
          scroll(x,b+.084,z+.497,.774,.114,id)
          for(let a of [-.262,0,.262]){
             ridge(pointed(x+a,b+1.231,.26,.18,4),z+.399,.043,brass,.022)
             k.add(new T.RingGeometry(.041,.053,8).translate(x+a,b+1.282,z+.39),brass)
          }
          for(let t of [-1,1]){
             const sx=x+t*.404
             k.rod(sx,b+.084,z+.389,sx,b+1.326,z+.389,.027,brass,6)
             box(sx,b+.138,z+.396,.071,.092,.064,brass)
             box(sx,b+1.289,z+.396,.084,.064,.074,brass)
          }
       }
       box(s*.087,3.727,z+.271,.059,4.986,.094,brass)
       k.rod(s*.116,2.079,z+.465,s*.116,2.693,z+.465,.025,brass,8)
       for(const h of [2.103,2.668])k.rod(s*.116,h,z+.303,s*.116,h,z+.47,.041,brass,7)
       }))
    }
    const upper=pointed(0,6.29,3.58,1.67)
    patch([[1.79,6.29,.52],...upper.reverse().slice(1).map(([x,y])=>[x,y,.52])],bronze)
    ridge(upper,.547,.122,brass,.058)
    for(let j=-5;j<=5;j++){
       const x=j*.268,h=j===0?1.203:.842-.07*abs(j)
       votive(x,6.391,.626,j===0?.391:.22,h,j===0?0xb18854:0x90754f,j+5)
       if(j){
          const X=x+Math.sign(x)*.137
          box(X,6.424+h*.461,.594,.049,h*.939,.136,aged)
       }
       ridge(pointed(x,6.39+h*.971,j?.241:.404,j?.129:.194,3),.599,.051,metal,.043)
    }
    box(0,6.304,.632,3.521,.127,.247,aged)
    box(0,6.248,.668,3.519,.032,.228,metal)
    // The glass pocket doors are parked at the jambs. Leave the real
    // opening through to the nave clear, including the bronze pulls.
    const inset=c.exterior.glass
    plane(0,5.654,.572,3.543,1.047,inset)
    box(0,5.126,.578,3.619,.112,.231,aged)
    box(0,5.204,.642,3.647,.043,.182,metal)
    box(0,5.667,.594,.042,1.064,.047,aged)
    box(0,5.105,.734,.339,.102,.068,black)
    box(0,5.099,.778,.063,.037,.021,0x685741)
    for(let s of [-1,1]){
       plane(s*1.586,3.199,.793,.411,3.743,inset)
       box(s*1.388,3.163,.809,.033,3.801,.046,metal)
       box(s*1.767,3.752,.764,.071,5.063,.146,aged)
       box(s*1.572,1.391,.798,.416,.283,.123,aged)
       box(s*1.576,1.537,.815,.419,.039,.128,metal)
       for(let j=0;j<5;j++)box(s*(1.424+.069*j),2.691,.809,.041,.044,.011,white,0,0,.785)
       box(s*1.579,2.622,.811,.379,.016,.013,white)
       k.rod(s*1.441,2.089,.881,s*1.441,2.894,.881,.023,metal,7)
       for(let y of [2.173,2.814])k.rod(s*1.441,y,.811,s*1.441,y,.886,.014,aged,6)
    }
    box(0,1.269,1.652,3.414,.018,1.648,0x372e2c)
    for(let z of [.841,2.453])box(0,1.277,z,3.419,.011,.033,metal)
    for(let j=-6;j<=6;j++)box(0,1.281,1.657+.104*j,3.298,.007,.017,0x554640)
 }
 // The lower tympanum is stone tracery with a cross at its centre.
 // Keep this distinct from the much higher rose window.
 const masonry=c.exterior.stone,metal=c.exterior.brass,aged=c.exterior.door
 function trefoil(x,y,z,r,leaves,phase=0,carrier=shade){
    const q=[],n=leaves*6
    for(let i=0;i<=n;i++){
       const a=i*tau/n+phase,w=r*(.847+.153*cos(a*leaves-phase*leaves))
       q.push([x+w*cos(a),y+w*sin(a)])
    }
    patch([[x,y,z],...q.map(([u,v])=>[u,v,z])],carrier)
    ridge(q,z+.017,r*.249,masonry,.056)
    if(r>.3)ridge(q.map(([a,b])=>[x+(a-x)*1.177,y+(b-y)*1.177]),z+.058,r*.104,stone,.047)
 }
 function tympanum(spring){
    const y=spring+1.39,Z=.313
    const dark=0x473d39
    const list=(r,n=36)=>Array.from({length:n+1},(_,i)=>[r*cos(i*tau/n),y+.981*r*sin(i*tau/n)])
    ridge(list(1.824),Z,.219,dove,.159)
    ridge(list(1.796),Z+.084,.132,stone,.138)
    ridge(list(.812),Z+.026,.156,stone,.143)
    trefoil(0,y,Z+.006,.696,4,0,dark)
    for(let j=0;j<4;j++){
       const a=j*pi/2
       trefoil(cos(a)*1.303,y+sin(a)*1.291,Z+.018,.472,4,pi/4,dark)
       trefoil(cos(a+.7854)*1.272,y+sin(a+.7854)*1.27,Z+.035,.377,3,a,dark)
       const x=.689*cos(a),b=y+.691*sin(a)
       box(x,b,Z+.171,.137,.166,.085,masonry,0,0,.785)
    }
    trefoil(0,y+1.925,Z+.061,.281,4,0,dark)
    for(let s of [-1,1]){
       trefoil(s*1.933,y-1.103,Z+.035,.366,4,pi/4,dark)
       trefoil(s*1.955,y-.396,Z+.071,.234,3,pi*.5,dark)
       ridge([[s*1.015,y+1.957],[s*1.466,y+1.481],[s*1.86,y+.697],[s*1.935,y]],Z,.079,marble,.132)
    }
    box(0,y,Z+.187,.117,1.048,.238,0x352925)
    box(0,y+.078,Z+.201,.817,.123,.241,0x352925)
    box(0,y+.046,Z+.334,.044,1.008,.037,aged)
    box(0,y+.078,Z+.348,.776,.053,.034,aged)
    box(0,8.346,.337,5.032,.585,.62,masonry)
    box(0,8.033,.492,4.917,.132,.633,dove)
    box(0,8.687,.477,4.963,.183,.624,stone)
    for(let t of [-1,1]){
       box(0,8.368+.238*t,.709,4.839,.071,.15,masonry)
       for(let i=1;i<7;i++){
          const u=.351*i*t
          trefoil(u,8.36,.659,.153,4,.785,0x887a66)
       }
    }
    trefoil(0,8.354,.681,.203,4)
    // Spandrels and crockets above the bronze leaves.
    for(let side of [-1,1]){
       box(side*2.123,6.92,.298,.652,2.32,.322,masonry)
       trefoil(side*1.754,7.581,.511,.338,4,pi*.25,0x948977)
       // A shallow carved spray follows the curvature of the hood.
       for(const [x,b,r] of [[1.197,7.786,.177],[1.414,7.642,.113],[2.101,7.214,.191],[2.164,7.633,.197]]){
          trefoil(x*side,b,.518,r,3,pi*.54,0x87796c)
       }
       const sweep=[[.957,7.88],[1.374,7.921],[1.715,7.868],[2.143,7.855],[2.307,7.661],
         [2.281,7.254],[2.166,7.021],[1.884,7.217],[1.64,7.32],[1.237,7.625],[.957,7.88]]
       ridge(sweep.map(([x,y])=>[x*side,y]),.543,.083,masonry,.054)
    }
    ridge(pointed(0,6.212,4.331,1.91),.628,.123,dove,.153)
    ridge(pointed(0,6.269,4.093,1.851),.713,.137,masonry,.077)
    for(let s of [-1,1]){
       box(s*2.056,3.775,.477,.205,5.204,.284,masonry)
       box(s*2.267,3.741,.283,.183,5.213,.253,marble)
       k.rod(s*1.934,1.543,.581,s*1.934,6.263,.581,.078,masonry,9)
       k.rod(s*2.167,1.512,.671,s*2.167,6.243,.671,.061,dove,8)
       box(s*1.996,1.514,.492,.391,.486,.481,masonry)
       for(let y of [1.753,1.833,6.207])box(s*2.025,y,.596,.433,.068,.404,stone)
    }
 }
 function bronzePortal(){
    // Small pedestrian panels are set into much taller cast leaves.
    // The side doors are closed, with a deep arched panel above them.
    const upper=pointed(0,7.17,3.053,2.403)
    box(0,6.743,.421,2.981,.863,.134,aged)
    patch(upper.slice().reverse().map(([x,y])=>[x,y,.503]),aged)
    ridge(upper,.549,.151,aged,.089)
    box(0,6.31,.554,2.928,.166,.156,bronze)
    box(0,6.356,.623,2.964,.049,.081,brass)
    for(let i=-3;i<=3;i++){
       ridge(pointed(i*.383,6.932,.381,.296,4),.587,.071,aged,.056)
       box(i*.383,6.79,.609,.049,.403,.081,bronze)
    }
    for(let i=-3;i<=3;i++){
       const x=i*.321,h=2.897-.37*abs(i)
       box(x,6.385+h*.5,.558,.056,h,.064,bronze)
    }
    box(0,3.752,.534,.053,4.992,.104,aged)
    for(let s of [-1,1]){
       const x=s*.673
       box(s*1.351,3.751,.536,.155,5.068,.212,aged)
       box(s*1.433,3.741,.637,.038,5.088,.063,brass)
       for(let y of [1.404,3.535,6.211]){
          box(x,y,.592,1.317,.099,.129,aged)
          box(x,y+.038,.658,1.298,.024,.032,brass)
       }
       for(let i=0;i<2;i++){
          const h=i?2.384:1.883,y=i?4.878:2.461
          box(x,y,.521,1.174,h,.111,0x211e1b)
          scroll(x,y,.591,1.119,h-.037,8)
          for(let t of [-1,1]){
             box(x+t*.511,y,.616,.068,h-.069,.095,aged)
             box(x+t*.462,y,.639,.018,h-.135,.078,brass)
             box(x+t*.301,y-.132,.625,.032,h-.424,.062,bronze)
             ridge(pointed(x+t*.193,y+h*.5-.478,.369,.331,4),.623,.066,aged,.072)
          }
          const center=y-.197
          box(x,center,.607,.041,.827,.061,aged)
          box(x,center+.057,.621,.441,.049,.058,bronze)
          box(x,center+.065,.657,.125,.125,.039,brass,0,0,.785)
          for(let j=0;j<4;j++){
             const X=x+.171*cos(pi*j*.5),Y=center+.064+.171*sin(pi*j*.5)
             box(X,Y,.667,.087,.087,.028,aged,0,0,.785)
          }
       }
       box(x,1.332,.634,1.241,.202,.113,aged)
       box(x,1.383,.692,1.194,.051,.061,metal)
       const u=s*.117
       box(u,2.417,.669,.134,.913,.064,bronze)
       k.rod(u,2.076,.77,u,2.788,.77,.021,metal,8)
       for(let y of [2.116,2.769])k.rod(u,y,.678,u,y,.77,.029,metal,7)
       box(u,2.004,.716,.041,.053,.041,metal,0,0,.785)
    }
 }
 function buttress(side,major,face){
    const x=side*(major?5.926:3.691),z=major?3.095:2.302
    const width=major?1.069:1.246,h=major?14.29:10.262
    const wall=major?.824:.849
    box(x,h*.5+.451,z-wall*.5,width,h-.9,wall,masonry)
    box(x,h+.071,z-wall*.5,width+.077,.197,wall+.049,dove)
    box(x,h+.231,z-wall*.5,width+.083,.137,wall+.054,masonry)
    const profile=[[1.237,.763,.272],[2.004,.083,.292],[2.087,.125,.237],
       [2.212,.146,.125],[2.358,.541,.111],[2.899,.068,.142],
       [2.967,.114,.169],[3.081,.077,.086]]
    for(let [y,d,r] of profile)box(x,y+d*.5,z-wall*.5,width+r,d-.003,wall+.811*r,masonry)
    for(let y of [2.123,2.948,3.124])box(x,y,z+.077,width+.197,.033,.091,dove)
    gable(x,h+.214,z-.028,width+.091,1.464)
    pinnacle(x,h+1.485,z-.294,.207,.934)
    if(!major&&side*face<0)return
    const p=z+.068
    box(x,4.103,p,.462,.561,.061,aged)
    box(x,4.097,p+.038,.407,.509,.029,0x30251c)
    box(x,4.114,p+.061,.373,.473,.033,0x5c4732)
    for(let j=0;j<5;j++)box(x,4.183-j*.055,p+.093,[.179,.274,.256,.216,.141][j],.014,.014,brass)
    for(let s of [-1,1]){
       box(x+s*.177,4.095,p+.092,.013,.441,.018,metal)
       box(x,4.095+s*.214,p+.091,.353,.014,.021,metal)
    }
    // Cast escutcheon with paired leaves and a cross above the tablet.
    box(x,4.985,p,.116,.593,.084,aged)
    box(x,5.099,p+.027,.368,.072,.098,aged)
    box(x,5.102,p+.091,.087,.098,.054,metal,0,0,.785)
    for(let s of [-1,1]){
       box(x+s*.107,4.799,p+.052,.121,.266,.148,aged,0,0,-s*.709)
       box(x+s*.107,4.799,p+.142,.019,.209,.049,brass,0,0,-s*.709)
    }
 }
 function portal(major,towerSide=1){
   const r=major?5.34:3.32,spring=major?8.81:7.17,rise=major?8.33:5.54
   const z=major?3.03:2.24,outer=major?6.27:3.82
   if(far){
      lancet(0,1,.22,r*1.33,major?13.8:9,black)
      return
   }
   const arc=pointed(0,spring,r*2,rise)
   // Deep stone reveals, built from diminishing limestone arch orders.
   const layers=near?(major?6:4):3
   function order(i){
     const t=i/(layers-1),a=r*(1-.533*t),q=rise*(1-.53*t),Z=z*(1-.89*t)
     const n=major?10:7,points=pointed(0,spring,a*2,q,n),next=pointed(0,spring,a*2-r*.29,q-rise*.145,n)
     const mat=near?masonry:i%3===1?dove:i%3===2?0xbdbbb5:stone
     for(let s of [-1,1]){
       const w=(outer-a)*.5
       box(s*(outer-w),(spring+1)/2,Z/2,2*w,spring-1,Z+.086,mat)
       if(near){
         k.rod(s*a,1.188,Z,s*a,spring,Z,r*.029,masonry,10)
         box(s*a,1.487,Z,r*.089,.564,r*.094,masonry)
         box(s*a,spring-.15,Z,r*.085,.3,r*.092,masonry)
         for(let [y,h,d] of [[1.31,.161,.109],[1.786,.109,.093],[1.886,.062,.082],
             [spring-.407,.121,.079],[spring-.274,.067,.101]]){
            box(s*a,y,Z,d*r,h,(d+.002)*r,masonry)
         }
         if(major||i%2===1)for(let t of [-1,1]){
            const x=s*a+t*.106
            box(x,spring-.281,Z+.226,.089,.214,.086,marble,0,0,t*.319)
         }
         if(major||i%2===0){
           k.rod(s*a,1.924,Z,s*a,1.998,Z,r*.038,dove,8)
           for(const h of [2.331,3.68,5.21,6.42])if(h<spring-.6)k.rod(s*a,h,Z,s*a,h+.009,Z,r*.0277,0xb5b0a7,8)
         }
         box(s*a,spring+.08,Z,r*.105,.19,r*.105,white)
       }
     }
     ridge(points,Z+.005,r*(near?.119:.21),mat,.161)
     if(near){
       ridge(points,Z+.106,r*.046,masonry,.164)
       ridge(pointed(0,spring,a*2-r*.081,q-.218,n),Z+.113,.083,dove,.087)
       for(let j=0;j<points.length-1;j++){
         const pos=(p,k,z)=>[p[k][0],p[k][1],z]
         patch([pos(points,j,Z),pos(next,j,Z-.58),pos(next,j+1,Z-.58),pos(points,j+1,Z)],i%3===1?shade:mat)
       }
     }
   }
   if(near){
      for(let i=0;i<layers;i+=2)k.phases(function mouldings(){order(i);order(i+1)})
      k.phases(gableFace)
   }else{
      for(let i=0;i<layers;i++)order(i)
      gableFace()
   }
   function gableFace(){
   const height=major?12.84:8.46,rake=x=>spring+height*(1-abs(x/outer))
   const face=[[-outer,spring],...arc,[outer,spring]]
   for(let j=0;j<face.length-1;j++){
     const [x0,y0]=face[j],[x1,y1]=face[j+1]
     patch([[x0,y0,z-.08],[x1,y1,z-.08],[x1,rake(x1),z-.08],[x0,rake(x0),z-.08]],marble)
   }
   const rim=[[-outer,spring],[0,spring+height],[outer,spring]]
   for(let i=0;i<2;i++){
      const [x,y]=rim[i],[X,Y]=rim[i+1]
      patch([[x,y,z-.099],[X,Y,z-.099],[X,Y,.01],[x,y,.01]],dove)
      patch([[x,y,.01],[X,Y,.01],[X,Y,z-.101],[x,y,z-.101]],stone)
   }
   ridge(rim,z,.39,dove);ridge(rim,z+.077,.218,white,.159)
   if(near)for(let j=1;j<=12;j++)for(let s of [-1,1]){
      const x=s*(j/13)*outer
      box(x,rake(x)+.162,z+.124,.246,.433,.283,marble,0,0,s*.59)
   }
   const innermost=pointed(0,spring,r*.93,rise*.48)
   patch(innermost.reverse().map(([x,y])=>[x,y,.17]),near&&major?masonry:black)
   if(major){
     if(near){
        const arc=pointed(0,6.261,4.325,1.775)
        for(let i=1;i<arc.length;i++){
           const [x,y]=arc[i-1],[X,Y]=arc[i]
           patch([[x,y,.476],[X,Y,.476],[X,8.086,.476],[x,8.086,.476]],masonry)
        }
        tympanum(spring)
     }else box(0,3.88,.22,3.57,5.31,.32,bronze)
   }else{
     box(0,3.86,.255,2.88,5.82,.46,0x302620)
     if(near){
        bronzePortal()
     }
   }
   if(near){
      const crest=spring+rise+1.26
      k.add(new T.RingGeometry(.74,.874,20).translate(0,crest,z+.08),white)
      k.add(new T.CircleGeometry(.754,20).translate(0,crest,z+.07),shade)
      const shield=[[-.423,.428],[-.386,-.171],[-.213,-.384],[0,-.531],[.213,-.384],[.386,-.171],[.423,.428],[-.423,.428]]
      patch(shield.slice(0,-1).map(([x,y])=>[x,crest+y,z+.123]),dove)
      ridge(shield.map(([x,y])=>[x,crest+y]),z+.146,.103,white,.036)
      box(0,crest,z+.146,.103,.642,.115,stone)
      box(0,crest+.074,z+.146,.547,.107,.118,stone)
      for(let t of [-1,1])for(let i=0;i<4;i++){
         const x=t*(i*.173+.51),y=crest+.461-i*.417
         k.add(new T.RingGeometry(.149,.226,9).translate(x,y,z+.18),white)
      }
      for(let s of [-1,1]){
        pinnacle(s*outer,spring-.08,z-.13,major?.59:.47,major?5.12:3.64,true)
        buttress(s,major,towerSide)
      }
      pinnacle(0,major?21.44:15.57,z-.064,.31,1.72,true)
   }
   }
 }
 if(near)for(let s of [-1,1]){
    const x=s*(towerX-3.691)
    flag(k,c,x,8.663,front+2.382,s<0,s)
    box(x,8.659,front+2.394,.21,.303,.219,aged)
    box(x,4.916,front+2.397,.104,.263,.135,aged)
    k.rod(x,4.916,front+2.448,x+s*.31,12.359,front+6.478,.011,bronze,4)
    k.rod(x+.064,4.918,front+2.471,x+.109,8.637,front+2.461,.012,bronze,4)
 }
 if(near)for(let j=0;j<6;j++){
    const x=(j-2.5)*2.06
    lancet(x,18.06,front+.17,1.69,3.16,shade)
    votive(x,18.19,front+.32,.761,2.312,white,j)
    gable(x,20.66,front+.45,2.054,2.17)
    pinnacle(x+.916,20.23,front+.39,.29,2.04)
    box(x,17.72,front+.245,2.06,.403,.642,stone)
    box(x,15.91,front+.174,2.061,.792,.237,shade)
    for(let i of [-1,0,1]){
       const u=x+i*.694
       k.add(new T.RingGeometry(.231,.313,12).translate(u,15.91,front+.388),stone)
       for(let j of [-1,1])plane(u+.156*j,15.91,front+.394,.075,.817,stone,0,0,j*.594)
    }
 }
 if(near)for(const s of [-1,1]){
    k.group(towerX*s,0,front+.34,0,()=>{
       box(0,15.92,0,6.17,.309,.641,dove)
       box(0,16.24,.071,6.24,.255,.685,stone)
       for(let t of [-1,1])for(let j=0;j<2;j++){
          const x=(1.697+j*.812)*t
          lancet(x,13.15,.043,.674,2.625,shade)
       }
    })
    k.group(s*7.637,0,front+1.16,0,()=>{
       box(0,6.04,0,1.12,11.81,1.18,masonry)
       for(let y of [1.66,2.282,7.784,11.671]){
          box(0,y,0,1.36,.246,1.378,dove)
          box(0,y+.17,0,1.371,.153,1.387,masonry)
       }
       pinnacle(0,13.47,.12,.96,6.33,true)
       lancet(0,8.129,.616,.916,3.613,shade)
       votive(0,8.233,.722,.649,2.389,marble,s+1)
       gable(0,11.377,.76,1.31,1.98)
       ridge(pointed(0,6.26,.842,1.231),.612,.128,masonry,.093)
       trefoil(0,6.723,.649,.211,3,pi*.5,0x998f84)
       for(let j of [-1,1]){
          k.rod(j*.425,2.381,.611,j*.425,6.261,.611,.048,masonry,8)
          k.rod(j*.491,8.029,.688,j*.491,10.846,.688,.06,masonry,7)
          box(j*.484,8.119,.671,.166,.21,.211,masonry)
          box(j*.484,10.681,.68,.186,.237,.223,dove)
       }
    })
 }

 k.phases(function centerPortal(){k.group(0,0,front,0,()=>portal(true))})
 if(near)k.group(0,0,front,0,()=>k.phases(fittings,bronzeDoors))
 for(let s of [-1,1])k.phases(function sidePortal(){k.group(s*towerX,0,front,0,()=>portal(false,s))})
}

function towers(k,c){
 const {stone,white,dove}=c.finishes
 const {near,far,T,patch,ridge,pointed,roseWindow,lancet,marble,pinnacle,dart,choir,cross,gable}=c
 const {box,plane,rod}=k
 const oct=(y,r,R,h,m)=>k.add(new T.CylinderGeometry(R,r,h,8,1,false,pi/8).translate(0,y+h/2,0),m)
 function upper(){
   const R=5.18,A=R*cos(pi/8)
   oct(stage,R,R,spire-stage,far?shade:marble)
   oct(spire,R,.28,97.71-spire,stone)
   cross(0,97.69,0,tip-97.69)
   if(far)return
   for(let h of [stage,stage+1.9,50.1,56.88,57.84])oct(h,5.54,5.5,.32,h===50.1?dove:white)
   for(let i=0;i<8;i++)k.group(0,0,0,i*pi/4,()=>{
      const side=R*sin(pi/8),Z=A+.106
      lancet(0,43.24,Z,2.86,12.39,black)
      box(0,48.91,Z+.06,.167,11.33,.254,stone)
      box(0,50.17,Z+.05,2.91,.23,.27,dove)
      box(side,49.75,A,.49,16.88,.51,white)
      if(near){
         for(let s of [-1,1]){
            const a=pointed(.69*s,53.61,1.27,1.37)
            ridge(a,Z+.121,.114,white,.05)
         }
         for(let j=0;j<17;j++)plane(0,43.58+j*.36,Z+.041,2.72,.079,shade)
         pinnacle(side,54.87,A,.65,8.54,true)
         gable(0,54.51,Z+.21,3.68,5.68)
         lancet(0,55.06,Z+.29,1.56,2.92,dove)
         for(let s of [-1,1]){
            ridge([[s*1.76,54.53],[s*.094,59.89]],Z+.347,.077,stone,.089)
            for(let j=0;j<3;j++){
               const x=s*(1.337-.381*j)
               box(x,56.22+j*1.16,Z+.399,.193,.288,.184,stone,0,0,.583*s)
            }
            dart(side+s*.316,58.35,A+.234,.213,2.42)
         }
         dart(0,59.65,Z+.233,.241,1.42)
         for(let y of [46.17,52.23])box(side,y,A,.805,.22,.804,stone)
      }
      const radius=y=>R-(y-spire)*(R-.28)/(97.71-spire)
      const at=(x,y,delta=.0)=>[x,y,radius(y)*cos(pi/8)+delta]
      rod(...at(side,spire),...at(.109,97.67),near?.136:.118,white,near?5:3)
      // Taper the cusped recesses along each of the eight spire faces.
      for(let j=0;j<(near?9:4);j++){
         const y=spire+(near?2.91:2.66)+j*(near?4.21:7.41)-(near?.082*j*j:0)
         const h=near?3.90-j*.171:6.13,w=radius(y+h/2)*.183
         const p=(near?[[0,0],[.74,.109],[1,.328],[.87,.578],[0,1],[-.87,.578],[-1,.328],[-.74,.109]]:[[0,0],[1,.38],[0,1],[-1,.38]]).map(([x,v])=>at(w*x,y+h*v,.036))
         patch(p,near?0x8c8980:shade)
         if(near){
            const q=p.map(([x,a,z])=>at(x*.76,y+.32+(a-y)*.797,.078))
            patch(q,dove)
            if(j<6){
               patch([at(0,y+.42,.099),at(w*.51,y+1.03,.099),at(0,y+h*.86,.099),at(-w*.51,y+1.03,.099)],stone)
               patch([at(0,y+.51,.114),at(w*.34,y+1.02,.114),at(0,y+h*.68,.114),at(-w*.34,y+1.02,.114)],0x797975)
               for(let s of [-1,1]){
                  const R=w*s
                  const line=[at(1.22*R,y,.043),at(1.29*R,y,.043),at(R,y+h,.043),at(.92*R,y+h,.043)]
                  patch(s<0?line.reverse():line,s<0?white:shade)
               }
            }
            box(radius(y)*sin(pi/8),y,radius(y)*cos(pi/8),.43,.33,.45,white,pi/4,0,pi/4)
         }
      }
   })
 }
 function tower(side){
   box(0,stage*.5,0,9.8,stage,9.8,marble)
   for(let d=0;d<4;d++){
     k.group(0,0,0,d*pi*.5,()=>{
       if(!far){
          for(let y of [1.17,16.55,18.26,32.37,40.77])box(0,y,4.92,9.91,y===18.26?.48:.28,.68,y===16.55?dove:white)
          lancet(0,19.07,5.097,5.23,11.4,choir,true)
          if(d===(side>0?1:3)){
             lancet(0,4.36,5.033,4.02,8.21)
             gable(0,12.91,5.09,5.61,3.38)
             box(0,1.81,4.985,6.35,3.6,.427,dove)
          }
          if(near){
             for(let i=0;i<4;i++)lancet((i-1.5)*1.49,33.18,5.03,1.115,6.32,black)
             for(let i=0;i<7;i++)lancet((i-3)*.829,16.86,5.015,.658,1.16,dove)
             for(let j=0;j<4;j++){
                gable((j-1.5)*1.49,39.09,5.044,1.57,2.55)
                pinnacle((j-1.5)*1.49,40.77,4.98,.29,2.36)
             }
             ridge([[-3.38,27.25],[0,34.82],[3.38,27.25]],5.341,.294,white,.165)
             ridge([[-3.30,26.74],[0,34.01],[3.30,26.74]],5.28,.202,dove,.154)
             for(let s of [-1,1])for(let j=1;j<9;j++)box(s*(j*.38+.084),34.95-j*.849,5.477,.257,.417,.231,white,0,0,.557*s)
             pinnacle(0,34.48,5.34,.294,2.35)
             for(let x of [-3.55,3.55])pinnacle(x,29.2,5.13,.734,7.64,true)
          }
       }
       // Two-plane buttress reduces in stages before the freestanding corner spires.
       if(far)box(4.38,stage/2,4.44,1.89,stage,1.89,stone)
       else{
         box(4.38,9.13,4.44,2.23,18.26,2.13,marble)
         box(4.38,24.31,4.44,1.84,12.17,1.84,marble)
         box(4.38,35.83,4.44,1.31,10.98,1.27,stone)
       }
       pinnacle(4.38,40.74,4.44,1.49,14.21,near)
       if(near){
          for(let y of [2.21,10.66,18.29,28.2,33.82,39.99]){
             const r=y<19?2.53:y<29?2.12:1.68
             box(4.38,y,4.44,r,.36,r,white)
             box(4.38,y-.27,4.44,r-.08,.145,r-.08,dove)
          }
          for(let y of [19.2,33.9]){
             const z=y<30?5.4:5.14
             lancet(4.38,y,z,.91,4.1,shade)
             pinnacle(4.38,y+4.1,z,.48,4.2)
          }
          if(!d||d===(side>0?1:3)){
            const x=d?-4.38*side:4.38*side,z=5.91
            box(x,4.8,z,1.84,9.58,1.82,marble)
            box(x,10.04,z,1.88,1.76,1.9,stone,0,-.385)
            box(x,9.09,z,2.175,.33,2.07,white)
            box(x,1.37,z,2.13,.69,2.16,dove)
            pinnacle(x,10.64,z,.42,3.36)
          }
       }
     })
   }
   k.phases(upper)
 }
 k.group(0,0,front,0,()=>{
   if(!near)box(0,17.01,-5.08,15.69,34.02,10.16,marble)
   else{
     box(0,20.138,-.318,15.69,27.764,.636,marble)
     for(let s of [-1,1]){
       box(s*4.815,3.128,-.318,6.06,6.256,.636,marble)
       box(s*7.69,17.01,-5.24,.31,34.02,9.48,marble)
     }
   }
   gable(0,33.97,0,15.71,11.42,true)
   cross(0,45.03,.1,2.50)
   roseWindow(0,26.71,.155,3.965,true)
   if(far)return
   ridge(pointed(0,26.05,12.32,10.02),.235,.63,dove)
   for(let d=0;d<3;d++)ridge(pointed(0,26.05,12.44+d*.66,10.1+d*.58),.309,.278,white,.135)
   for(let s of [-1,1]){
      box(6.66*s,22,.223,.52,8.4,.60,marble)
      pinnacle(6.91*s,35.67,.29,.907,8.41,true)
      if(near){
         roseWindow(s*2.48,32.25,.151,.823,false)
         roseWindow(s*.99,37.94,.185,.657,false)
         for(let j=0;j<3;j++)lancet(s*(4.39+j*.608),21.24,.218,.49,j===0?6.53:5.7,shade)
         for(let j=0;j<5;j++){
            const a=(j+.5)*pi/5
            const b=sin(a)*4.55*s,d=cos(a)*4.55+26.71
            k.add(new T.RingGeometry(.331,.417,12).translate(b,d,.231),dove)
            k.add(new T.RingGeometry(.204,.333,12).translate(b,d,.248),white)
         }
         for(let i=1;i<=16;i++){
            const t=i/17
            box(s*(7.22*(1-.17*t-.83*t*t)+.097),26.06+11.28*t*(1.19-.19*t),.422,.32,.34,.296,stone,0,0,.712)
         }
         pinnacle(s*4.91,34.6,.1,.551,4.023)
         gable(s*1.85,37.02,.077,3.04,3.12)
      }
   }
   roseWindow(0,40.08,.276,1.44,false)
   if(near)lancet(0,31.37,.189,1.626,3.637,choir)
 })

 for(let side of [-1,1])k.phases(function spireBase(){k.group(side*towerX,0,front-4.9,0,()=>tower(side))})
}

const stepTop=1.23
// Both transepts have seven steps, with different setbacks to their
// street sidewalks (approximately 3.25 m and 6.90 m beyond the nosing).
const transeptEnd=x=>x<0?29.86:33.51
// At grade all coordinates below are local to the surveyed Fifth Avenue
// entrance. Share the bay and seating plan with walking and finish work.
const naveZ=[8.05,14.9,21.75,28.6,35.45,42.3,49.15]
const apseZ=[-8.05,-15.92,-23.79,-31.66]
const benchZ=[4.43,5.44,6.45,...naveZ.slice(0,-1).flatMap(z=>[.48,1.5,2.52,3.54,4.56,5.58].map(d=>d+z))]
const wingX=[10.22,11.24,12.26,13.28,14.3,15.32,16.34,17.36]
const altarTread=z=>z<1.06?.148*min(6,Math.ceil((1.06-z)/.344)):0
function naveFloor(x,z){
  const a=abs(x)
  if(z>59.58||z< -30.8)return null
  if(z>=57.77)return a<1.338?stepTop:null
  if(z>48.23)return a<7.11?stepTop:null
  if(a>(abs(z)<14.71?21.74:z>0?16.02:15.91))return null
  if(a<6.34)return stepTop+altarTread(z)
  return stepTop
}
function naveSolid(x,z){
  const a=abs(x),d=abs(z)
  if(z>48.23)return (a-7.42)**2+(z-49.15)**2<1.23
  if(a<6.61&&z< -1.07)return true
  if(a>=6.10&&a<6.61&&z<1.24)return true
  // An aisle alongside the crossing, distinct from the transept seating.
  if(a>9.76&&a<17.91&&d>.79&&d<5.95)return true
  if(d>8.71&&d<13.76&&a>19.89)return true
  if(z< -29.23&&abs(a-12.95)<2.526)return true
  if(d>6.93&&d<9.17&&abs(a-14.85)<1.08)return true
  if(abs(a-14.85)<.81&&d>13.91)return true
  if(abs(a-7.42)<1.14){
    for(const q of z<0?apseZ:naveZ)if((a-7.42)**2+(z-q)**2<1.23)return true
  }
  if(z>=3.99&&z<=48.34&&(a>1.53&&a<6.285||a>8.458&&a<12.54&&z>8.03)){
     for(let q of benchZ)if(abs(q-z)<.469)return true
  }
  return false
}
// Side towers, chapel returns and apse remain solid where the cutaway
// ends. The open leaves fold into the vestibule, away from the stairs.
function cathedralShell(x,z){
  const a=abs(x)
  if(z>=48.23&&z<58.75)return a<17.59
  if(z<48.23&&z>=15.30)return a<19.02
  if(abs(z)<15.30)return a<23.19
  if(z<=-15.30&&z> -36.34)return a<18.5
  if(z<=-36.34&&z> -58.68)return a<5.38||x*x+(z+36.16)**2<120
  return false
}
function rise(x,z){
  const inside=naveFloor(x,z)
  if(inside!==null)return inside
  const a=abs(x)
  if(a>=26.45&&a<=transeptEnd(x)&&abs(z)<3.86)return .024
  if(a>=23.01&&a<26.45&&abs(z)<3.86)return min(7,Math.ceil((26.45-a)/.367))*.143
  if(abs(a-22.46)<1.435&&z< -61.64&&z> -63.537)return .184*min(8,Math.ceil((63.537+z)/.214))
  if(abs(z-seatLine)<.356&&avenueGranite.some(t=>abs(x-t)<.79))return .4165
  if(abs(x)>20.74||z<58.31||z>69.2)return null
  if(z<63.64)return stepTop
  return max(.056,.056+Math.ceil((66.44-z)/.35)*((stepTop-.056)/8))
}
// The low granite seats sit inside the outside curb. Keep the centre
// opening and the full width behind the tree pits free for pedestrians.
// Two openings line up with the surveyed trees and their soil beds.
const avenueGranite=[-19.891,-15.682,-7.702,-3.58,3.198,7.548,11.578,19.726]
const seatLine=71.208
function plaza(k,c){
 const {near,marble,exterior}=c,{box,rod}=k
 if(c.far)return
 const paving=near?exterior.stone:marble
 const metal=near?exterior.brass:brass
 box(0,.021,63.78,41.427,.068,10.82,paving)
 box(0,stepTop/2,60.98,41.48,stepTop,5.32,near?paving:stone)
 for(let j=0;j<8;j++){
    const z=66.44-(j+.5)*.35,y=rise(0,z)
    box(0,(y-.058)*.5,z-.003,41.446,y-.058,.346,near?paving:dove)
    if(near){
      const d=41.48/17,b=j%2?.521:0
      for(let i=-8;i<=8+Number(!!b);i++){
         const left=max(-20.74,(i-b-.5)*d),right=min(20.74,(i-b+.5)*d)
         box((left+right)*.5,y-.031,z+.009,right-left-.007,.062,.361,paving)
      }
      box(0,y-.071,z+.169,41.449,.023,.026,0x63594d)
      box(0,y-.041,z+.191,41.454,.017,.012,0x938b7e)
    }else box(0,y-.028,z,41.48,.056,.35,stone)
 }
 // Dressed stone blocks with a cut bevel and a shadow line around the foot.
 for(let x of avenueGranite){
    box(x,.204,seatLine,1.58,.388,.711,paving)
    if(!near)continue
    box(x,.025,seatLine,1.599,.046,.728,0x45413a)
    box(x,.402,seatLine,1.546,.029,.677,paving)
    for(let s of [-1,1]){
       box(x,.396,seatLine+s*.343,1.551,.025,.029,paving,s===1?0:pi,.7854)
       box(x+s*.774,.396,seatLine,.025,.031,.685,paving,0,0,s*.7854)
    }
 }
 if(!near)return
 for(let x of [-16.66,-9.14,-3.74,3.74,9.14,16.66]){
   for(let z of [63.37,64.9,66.45]){
      const y=rise(x,z)
      rod(x,y,z,x,y+.91,z,.036,bronze,8)
      rod(x,y+.009,z,x,y+.071,z,.113,bronze,10)
      for(let [h,r,H] of [[.082,.081,.036],[.156,.063,.118],[.224,.073,.033],[.797,.049,.035]]){
         rod(x,y+h-H/2,z,x,y+h+H/2,z,r,metal,7)
      }
   }
   rod(x,2.139,63.37,x,.963,66.45,.043,metal,8)
   rod(x,1.849,63.37,x,.673,66.45,.017,bronze,6)
   for(let [h,z,s] of [[2.139,63.37,-1],[.963,66.45,1]]){
      rod(x,h-.034,z,x,h+.038,z,.054,metal,7)
      const a=z+s*.161
      rod(x,h,z,x,h,a,.041,metal,7)
      rod(x,h,a,x,h-.127,a+s*.051,.039,metal,7)
      rod(x,h-.127,a+s*.051,x,h-.204,z,.031,metal,7)
   }
 }
}
window.Landmarks ||= {}
window.Landmarks.patrick={
 bins:['1081150','1081149','1082595'],north:119,h:tip,
 lon:-73.9761304,lat:40.75850285,w:62,depth:126,
 // Only the west portal exposes the furnishings. Measured from the two
 // open leaves to the outer jamb and hood, with extra margin for flight.
 prepareView(group,eye,site){
    if(site.current!==0)return
    const [x,z]=site.toLocal(eye.x,eye.z),a=abs(x),y=eye.y-site.Y-stepTop
    const inside=z> -41&&z<62&&a<25.5&&y<38
    const doorway=z>=57&&a<4.5+(z-57)*1.21&&y<8+(z-57)*.81
    const show=inside||doorway
    if(group.patrickInside===show)return
    group.patrickInside=show
    for(const child of group.children)if(child.material?.userData.patrickNave)child.visible=show
 },
 walk:rise,phased:true,phaseMid:true,ignoreBins:['1081150'],
 block(x,z){
    if(naveFloor(x,z)!==null)return naveSolid(x,z)
    if(cathedralShell(x,z))return true
    const a=abs(x)
    if(z>=58.09&&z<61.76){
       if(a<2.66)return z<59.53
       if(a<6.25)return z<58.83+(a-2.51)*.946
       if(abs(a-7.64)<.65)return z<60.41
       if(abs(a-towerX)<1.58)return z<59.39
       if(abs(a-towerX)<3.84)return z<59.16+(abs(a-towerX)-1.56)*1.13
       if(abs(a-16.86)<1.06)return z<60.71
    }
    if(a>22.67&&a<23.82&&abs(z)<3.85)return true
    if(a>20.76&&a<29.64&&z>17.32&&z<55.77)return true
    return false
 },
 build(k,b,lod=0){
    const cache=k.shared.patrick||={}
    if(!lod)k.phases(function ashlarBlocks(){prepare(k,cache,'marble',()=>ashlar(k))},
        function aisleGlass(){cache.nave??=leadwork(k,false,3)},function choirLights(){cache.choir??=leadwork(k,false,5)},
        function rose(){cache.rose??=leadwork(k,true,0)})
    if(lod===1)k.phases(function aisleGlass(){cache.nave??=leadwork(k,false,3)},
        function rose(){cache.rose??=leadwork(k,true,0)})
    k.group(b.x,0,b.z,b.ry,()=>k.phases(function structure(){
       const c=atelier(k,lod)
       k.phases(function bellTowers(){towers(k,c)},function portals(){westDoors(k,c)},
          function stairs(){plaza(k,c)},function envelope(){church(k,c)},
          function rectory(){houses(k,c)},function churchyard(){gardens(k,c)})
       if(!lod)k.group(0,stepTop,0,0,()=>k.phases(
          function stainedGlass(){prepare(k,cache,'vitrum',()=>apseGlass(k))},
          function naveStone(){prepare(k,cache,'hall',()=>navePalette(k,b,cache.vitrum))},
          function cathedral(){nave(k,b,c)}))
    }))
 }
}

function church(k,c){
 const {stone,white,dove}=c.finishes
 const {T,near,far,patch,marble,lancet,choir,cross,gable,facet,pinnacle,ridge,dart,roseWindow,pointed}=c
 const {box,plane}=k
 // Slate roofs cross at full ridge height. The outside aisles carry copper.
 function roof(width,z0,z1,sill,h,m){
   const run=(z1+z0)*.5,length=z1-z0,a=Math.atan2(h,width),l=Math.hypot(h,width)
   for(let s of [-1,1]){
      if(near&&width>8){
         // The slate roof over the transept intersects the nave in four
         // diagonal valleys. Extending the fascia through the crossing
         // would expose a strip of exterior slate under the high vault.
         for(let sign of [-1,1]){
            const q=sign>0?z1:z0,end=sign*width,d=abs(q-end),center=.5*(q+end)
            box(s*width*.5,sill+.5*h,center,l,.215,d,m,0,0,-s*a)
            box(s*width,sill,center,.314,.39,d,white)
            const face=[[0,sill+h+.112,0],[s*width,sill+.112,end],[0,sill+h+.112,end]]
            patch(sign===s?face.reverse():face,m)
            patch(face.reverse().map(([x,y,z])=>[x,y-.21,z]),m)
         }
      }else{
         box(width*.5*s,sill+h*.5,run,l,.215,length,m,0,0,-s*a)
         if(!far)box(s*width,sill,run,.314,.39,length,white)
      }
   }
   if(!far)box(0,sill+h+.045,run,.35,.345,length,stone)
   if(near)for(let s of [-1,1])for(let f=.10;f<length;f+=2.48){
      box(width*.5*s,sill+h*.5+.14,z0+f,l,.037,.078,m===slate?0x555a64:0x648679,0,0,-s*a)
   }
 }
 const a=8.06
 if(!near){
    box(0,15.87,9,2*a,31.74,81.5,marble)
    box(0,15.89,0,45.88,31.78,16.27,marble)
 }else for(let s of [-1,1]){
    box(s*7.924,24.744,28.94,.272,13.992,41.68,marble)
    box(s*7.924,24.744,-19.925,.272,13.992,23.65,marble)
    box(s*22.805,23.26,0,.27,17.04,16.27,marble)
    for(let t of [-1,1])box(t*15.42,24.764,s*7.995,15.01,14.032,.28,marble)
 }
 roof(a+.07,-31.78,58.5,31.75,10.14,slate)
 k.group(0,0,0,pi/2,()=>roof(a+.08,-22.92,22.92,31.77,10.15,slate))
 if(!far){
    k.rod(0,41.9,0,0,44.55,0,.105,gold,6)
    cross(0,44,0,2.03)
 }
 for(let s of [-1,1]){
    const yaw=s*pi*.5
    // Five bays of aisle windows on the nave. Three more flank the sanctuary.
    for(let end of [-1,1])k.phases(function aisleWalls(){
       const frontEnd=end>0,n=frontEnd?5:3
       const half=frontEnd?18.83:18.39,z0=frontEnd?15.32:-36.26,z1=frontEnd?49.07:-15.30
       const center=(z0+z1)/2,length=z1-z0,bay=length/n
       if(!near)box(s*half/2,7.63,center,half,15.26,length,marble)
       else{
         box(s*(half-.158),7.63,center,.316,15.26,length,marble)
         box(s*(half+7.44)*.5,7.55,frontEnd?48.89:-36.07,half-7.44,15.10,.36,marble)
       }
       box(s*(half+8.1)/2,17.06,center,Math.hypot(half-8.05,3.63),.26,length,copper,0,0,-s*.327)
       k.group(s*half,0,center,yaw,()=>{
          if(!far){
             box(0,1.62,.037,length+.082,3.24,.363,dove)
             box(0,3.41,.093,length+.103,.27,.41,stone)
             box(0,14.24,.063,length+.118,.43,.515,white)
             for(let j=0;j<n;j++){
                const X=(j+.5-n*.5)*bay
                lancet(X,4.46,.067,4.12,8.24)
                if(near){
                   gable(X,13.05,.151,bay*.788,3.61)
                   roseWindow(X,14.03,.269,.56,false)
                }
             }
          }
          for(let j=1;j<n;j++){
             const x=(j-n*.5)*bay
             box(x,6.92,.117,1.33,13.8,1.04,marble)
             if(near){
                box(x,1.05,.19,1.51,2.10,1.16,dove)
                box(x,12.65,.17,1.48,.38,1.15,white)
                for(let s of [-1,1])pinnacle(x+s*.433,13.37,.44,.271,2.61)
                box(x,17.65,-4.80,.371,.35,11.49,stone,0,.34)
                box(x,19.24,-5.41,.31,.41,9.32,dove,0,.41)
             }
             pinnacle(x,13.73,.073,.932,7.02)
          }
       })
    })
    for(let [z0,z1,n] of [[8.12,49.30,6],[-31.67,-8.14,3]])k.phases(function clerestory(){
       const length=z1-z0,d=length/n
       k.group(s*a,0,(z0+z1)*.5,yaw,()=>{
          if(!far)box(0,21.27,.14,length,.41,.416,dove)
          for(let j=0;j<n;j++){
             const x=(j+.5-n*.5)*d
             if(!far){
               gable(x,31.68,.103,d*.84,3.60)
               lancet(x,22.48,.04,4.445,7.95)
               if(near){
                  roseWindow(x,32.58,.17,.52,false)
                  box(x,19.89,.04,d-.81,.51,.16,shade)
               }
             }
             if(!far)box(x-d*.5,25.80,.26,1.01,14.97,.89,stone)
             pinnacle(x-d*.5,32.75,.18,.89,6.56)
          }
       })
    })
    // Transept portals face the numbered streets.
    k.phases(function transeptPortal(){
    if(!near)box(11.57*s,7.63,0,22.91,15.26,30.66,marble)
    else{
      box(22.824*s,7.63,0,.402,15.26,30.66,marble)
      for(let t of [-1,1])box(20.675*s,7.63,15.125*t,4.59,15.26,.41,marble)
    }
    for(let sign of [-1,1]){
       box(s*15.36,17.1,sign*11.47,15.61,.256,8.024,copper,0,.436*sign)
       if(!far)k.group(15.46*s,0,sign*15.42,sign>0?0:pi,()=>{
          lancet(near?sign*s*5.117:0,4.53,.098,near?3.095:4.12,8.19)
         box(near?sign*s*5.117:0,2,.16,near?4.211:6.91,3.97,.29,dove)
       })
       if(!far)k.group(15.52*s,0,sign*8.15,sign>0?0:pi,()=>{
          for(let x of [-3.69,3.69]){
             lancet(x,22.42,.097,4.48,7.93)
             gable(x,31.43,.12,6,3.41)
          }
          box(0,21.25,.14,14.99,.41,.4,dove)
          box(0,26.01,.23,1.04,15.41,.84,stone)
          pinnacle(0,33.55,.14,.84,5.39)
       })
    }
    k.group(22.94*s,0,0,yaw,()=>{
       gable(0,31.75,.12,16.47,10.99,near)
       cross(0,42.64,.27,2.89)
       if(!far){
          lancet(0,14.21,.252,8.52,17.53,choir,near)
          for(let t of [-1,1])box(t*9.39,1.04,.314,11.74,2.06,.55,stone)
          for(let t of [-1,1]){
             lancet(t*11.24,4.25,.191,4.08,8.295)
             gable(t*11.24,15.06,.25,6.91,3.78)
             lancet(t*11.24,15.61,.375,2.06,2.38)
          }
          gable(0,8.53,.27,11.50,8.93,true)
          lancet(0,1.05,.435,6.62,11.85,black)
          box(0,3.815,.507,4.41,5.48,.15,bronze)
          const apron=transeptEnd(s)-26.44
          box(0,-.106,3.5+apron/2,7.72,.26,apron,stone)
          for(let j=0;j<7;j++)box(0,.0715*(j+1),3.32-.367*j,7.72,.143*(j+1),.367,stone)
          box(0,.5,.516,7.72,1,.855,marble)
          if(near){
             for(let z=0;z<3;z++){
                const w=7.44-.67*z
                ridge(pointed(0,6.78,w,6.79-.491*z),.721-.091*z,.31,stone,.18)
                for(let t of [-1,1])box(t*w*.5,3.88,.40,.281,5.83,.79,white)
             }
             for(let j=-2;j<=2;j++)box(j*.878,3.76,.61,.09,5.29,.103,brass)
             for(let y of [1.44,3.04,4.70,6.19])box(0,y,.629,4.41,.095,.11,brass)
             roseWindow(0,9.03,.67,1.58,false)
             box(0,6.77,.671,6.04,.243,.258,stone)
             for(let s of [-1,1]){
                ridge(pointed(1.59*s,6.78,2.83,2.563,7),.672,.167,stone,.085)
                ridge(pointed(1.40*s,8.32,2.663,2.306,7),.632,.146,dove,.068)
             }
             roseWindow(0,36.16,.31,1.83,false)
             for(let s of [-1,1]){
                box(s*5.46,13.64,.32,3.94,.395,.67,white)
                box(s*5.37,21.31,.162,.49,14.15,.49,stone)
                pinnacle(s*5.37,28.22,.162,.724,6.87,true)
                for(let y of [1.65,7.87,14.21,23.34,29.23]){
                   box(s*7.18,y,.204,2.16,.309,1.61,stone)
                   box(s*7.18,y-.24,.215,2.09,.173,1.53,dove)
                }
                lancet(s*7.18,15.06,.867,.919,5.46,shade)
                pinnacle(s*7.18,20.25,.867,.548,4.46)
             }
             ridge(pointed(0,24.08,10.01,9.043),.396,.304,white,.153)
          }
       }
       for(let t of [-1,1]){
          box(t*7.18,16.24,.17,1.86,32.37,1.29,stone)
          box(t*14.18,7.65,.151,1.49,15.24,1.31,marble)
          pinnacle(t*7.18,32.41,.17,1.67,11.41,true)
          pinnacle(t*14.18,15.21,.19,1.46,8.11)
       }
    })
    })
 }
 // Five polygonal faces close the apse. The Lady Chapel shares the axis.
 function apse(z,r,eave,h,roofMat,chapel){
    const step=pi/5,w=r*sin(step*.5)*2,dist=r*cos(step*.5)
    const point=i=>[r*sin(i*step),eave,z-r*cos(i*step)]
    for(let j=-2;j<=2;j++){
       const a=j*step,L=point(j-.5),R=point(j+.5)
       patch([R,L,[0,eave+h,z]],roofMat)
       k.group(dist*sin(a),0,z-dist*cos(a),pi-a,()=>{
          box(0,eave*.5,-.137,w,eave,.274,marble)
          if(!far){
            lancet(0,eave-(chapel?11.9:9.07),.059,w*.77,chapel?10.37:7.94)
            gable(0,eave-.22,.081,w*.87,2.87)
            box(0,eave-.64,.096,w,.232,.363,white)
          }
          pinnacle(-w*.5,eave-.73,0,.693,5.22)
       })
       if(!far)k.rod(...L,0,eave+h,z,.097,stone,4)
    }
 }
 k.phases(function chapel(){
 apse(-31.66,a,31.75,10.14,slate,false)
 apse(-36.17,10.85,15.27,3.74,copper,false)
 box(0,9.01,-44.96,10.44,18.02,17.05,marble)
 roof(5.31,-53.56,-36.48,18.05,5.52,copper)
 apse(-53.47,5.17,18.04,5.54,copper,true)
 // Copper flèche above the Lady Chapel.
 if(!far){
   const tube=(y,r,R,h,m)=>k.add(new T.CylinderGeometry(R,r,h,8,1,false,pi/8).translate(0,y+h/2,-53.47),m)
   tube(21.51,1.24,.97,3.12,copper)
   tube(24.56,.95,.84,3.56,shade)
   tube(28.06,1.14,.062,6.68,copper)
   cross(0,34.67,-53.47,1.63)
   if(near){
      for(let y of [24.2,24.66,26.35,27.92])tube(y,1.182,1.159,.202,0x729184)
      for(let j=0;j<8;j++)k.group(0,0,-53.47,j*pi/4,()=>{
         box(.37,26.24,.92,.151,4.62,.161,copper)
         dart(.37,28.51,.92,.291,1.46,copper)
         ridge(pointed(0,27.12,.62,.851,4),.952,.13,copper,.093)
         k.rod(.391,28.19,1.01,.019,34.51,.071,.041,0x91ad9f,4)
      })
   }
 }
 for(let s of [-1,1])k.group(s*5.22,0,-45.18,s*pi/2,()=>{
   if(far)return
   for(let x of [-5.79,0,5.79]){
      lancet(x,5.59,.09,3.685,11.39)
      box(x-2.796,9,.02,.892,17.89,1.04,stone)
      pinnacle(x-2.796,17.46,.02,.781,5.4)
   }
 })
 })
}


// One handmade leaded-glass atlas for the clerestory, ambulatory and
// transepts. Tracery and robed figures stay in the glass, the stone orders
// and mullions have real relief. No captured photography is used here.
function apseGlass(k){
 const {T}=k,r=k.rng(193013)
 const map=k.tex(1024,576,(g,w,h)=>{
   const line=(x,y,u,v,c,b=1)=>{g.strokeStyle=c;g.lineWidth=b;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()}
   const ring=(x,y,r,c,b)=>{g.beginPath();g.arc(x,y,r,0,tau);g.strokeStyle=c;g.lineWidth=b;g.stroke()}
   const dot=(x,y,a,b,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,0,0,tau);g.fill()}
   const lead='#0f142b',ivory='#f2c67d',pearl='#78a5d7',wine='#c9274d',jade='#33a77e'
   const colors=[wine,jade,'#fdc960','#163aba','#ce82bf','#9776ff','#3e8bd4',pearl,'#ade5ff','#83d4ea']
   const pick=(c=colors)=>c[Math.floor(r()*c.length)]
   function rose(x,y,R,n){
     g.save();g.translate(x,y);ring(0,0,R,lead,R*.22);ring(0,0,R,pearl,R*.073)
     for(let j=0;j<n;j++){
       g.rotate(tau/n)
       dot(.583*R,0,R*.387,R*.225,lead);dot(.572*R,0,R*.329,R*.175,pearl)
       dot(.541*R,0,R*.289,R*.144,pick());dot(.535*R,0,R*.152,R*.081,ivory)
       ring(R*.784,0,R*.079,lead,1.4)
     }
     dot(0,0,R*.278,R*.278,wine);ring(0,0,R*.233,ivory,1.9);dot(0,0,R*.133,R*.133,ivory)
     g.restore()
   }
   function figure(x,y,s,c){
     // Each figure is drawn in a separate painted lancet with a halo,
     // folded cloak and bands of translucent, irregularly cut glass.
     g.save();g.translate(x,y);g.scale(s,s)
     const left=r()<.5?-1:1
     const paint=(d,fill,edge=lead,size=1.14)=>{
        const p=new Path2D(d)
        if(fill){g.fillStyle=fill;g.fill(p)}
        if(edge){g.strokeStyle=edge;g.lineWidth=size;g.stroke(p)}
     }
     if(left===1)g.scale(-1,1)
     const cloak=g.createLinearGradient(-15,2,15,3)
     cloak.addColorStop(0,'#211946');cloak.addColorStop(.26,c);cloak.addColorStop(.54,c)
     cloak.addColorStop(.77,'#79546c');cloak.addColorStop(1,c)
     const halo=g.createRadialGradient(0,-24,4,0,-24,16)
     halo.addColorStop(0,'#ffeb91');halo.addColorStop(.68,'#e4a531');halo.addColorStop(1,'#a77b45')
     dot(0,-24,14.8,14.9,halo);ring(0,-24,15.3,ivory,1.4);ring(0,-24,13,lead,1.2)
     for(let j=0;j<12;j++){
        const t=tau*j/12
        line(10*sin(t),-24+10*cos(t),13*sin(t),-24+13*cos(t),ivory,.91)
     }
     dot(0,-22,8.37,11.33,lead)
     paint('M-4-29 Q-1 -33 6 -28 L7 -21 L9 -19 L6 -18 Q5 -10 1 -11 L-5 -15 L-6 -23 Z','#e5b37c')
     paint('M-4-28 Q5 -31 8 -23 L7 -28 Q1 -37 -7 -29 Q-12 -23 -8 -15 L-3 -10 L-5 -21 Z',r()<.5?'#815343':pearl)
     line(-1,-22,4,-22,lead,1.15);line(2,-16,5,-16,'#8c3921',.98)
     paint('M-4 -14 L6 -13 Q20 -9 18 3 L16 10 Q18 18 21 32 Q9 35 -21 32 L-15 8 Q-24 -11 -4 -14 Z',cloak)
     paint('M-5 -13 Q6 -6 10 -4 Q1 5 -3 26 L-15 30 Q-8 14 -4 7 L-14 -10 Z',r()<.5?'#98506b':'#d1ae78')
     paint('M-14 -10 L-2 7 L9 -5 M-2 7 Q-3 19 -9 30 M2 12 L1 30 M6 11 L11 29 M11 9 L17 29',null,ivory,1.2)
     paint('M-15 -6 Q-12 0 2 4 L6 -1 L-2 -6 L-9 -3 Z',pearl)
     paint('M14 -7 Q9 7 1 10 L-4 7 L6 1 L10 -8 Z',c)
     for(let j=0;j<8;j++)dot(-15+j*4.2,30+r()*1.2,.83,.99,ivory)
     if(r()<.5){
        line(-14,-21,-13,29,'#edbc66',1.9)
        line(-19,-16,-9,-16,ivory,1.5)
     }else{
        paint('M-1 2 L8 0 L9 9 L0 10 Z',wine)
        line(1,5,6,3,ivory,1)
     }
     g.restore()
   }
   for(let col=0;col<4;col++)k.phases(function stainedLancets(){
     g.save();g.translate(col*256,0)
     g.fillStyle=lead;g.fillRect(0,0,256,h)
     const blue=['#090e64','#2439cf','#2544db','#151c84','#0e42ab','#649af1','#372d80']
     const patch=[wine,jade,'#c7355a','#f3b82f','#c17142','#f5dd8e']
     for(let y=0;y<h;y+=8)for(let x=0;x<256;x+=8){
       const c=r()<(col===0?.13:col===1?.62:col===2?.25:.57)?pick(col===3?patch:colors):pick(blue)
       g.fillStyle=c;g.fillRect(x+.64,y+.5,r()*1.4+5.8,r()*1.5+5.79)
     }
     for(let i=0;i<3;i++){
       const x=(i+.5)*256/3
       for(let j=0;j<3;j++){
         const y=j*113+275
         g.save();g.translate(x,y)
         g.fillStyle=col===3?pick(patch):pick(blue);g.strokeStyle=lead;g.lineWidth=2
         g.beginPath();g.moveTo(-29,48);g.lineTo(-29,-21);g.quadraticCurveTo(-28,-40,0,-57)
         g.quadraticCurveTo(29,-41,29,-21);g.lineTo(29,48);g.closePath();g.fill();g.stroke()
         ring(0,-3,28,col===0?'#789bd9':ivory,2.6)
         for(const d of [-1,1]){
           line(27*d,38,27*d,-27,ivory,2);line(23*d,41,23*d,-25,pearl,1.7)
           line(34*d,-28,0,-58,ivory,2)
           for(let q=-4;q<6;q++)dot(d*34,q*10,2.2,2.4,q%2?pearl:wine)
         }
         figure(0,3,.928+r()*.163,colors[(j+i+3*col)%colors.length])
         for(let k=0;k<5;k++)line(-21,37+k*2.1,24,38+k*2.1,k%2?ivory:'#7372a4')
         g.restore()
       }
       for(let j=0;j<2;j++)rose(x,185+22*j,15,6)
       for(let d of [-1,1]){
         line(x+41*d,578,x+41*d,193,lead,9)
         line(x+41*d,578,x+41*d,193,col===1?'#817065':'#353035',5.4)
         line(x+41*d,190,x,147,lead,7)
         line(x+41*d,190,x,147,col===1?'#a39284':'#635c52',3.6)
       }
     }
     rose(128,88,62,9)
     for(const d of [-1,1]){rose(128+d*81,123,32,7);rose(128+d*41,161,20,6)}
     for(let y=153;y<575;y+=32)line(0,y,256,y,lead,1.7)
     for(let x=0;x<256;x+=21.333)line(x,0,x,576,lead,.81)
     g.restore()
   })
 },true)
 const mat=new T.MeshBasicMaterial({map,side:T.DoubleSide,color:new T.Color(.61,.88,1.81)})
 mat.userData.noShadow=true
 return mat
}


// Fluted piers receive warm light from the pendants. The stained glass
// cools surfaces facing the clerestory. The polished pavement uses local
// reflected rays, so the skylights move across it as the visitor walks.
function navePalette(k,b,glass){
 const {T}=k
 const origin=new T.Vector3(b.x,k.height(b.x,b.z)+stepTop,b.z)
 const basis=new T.Matrix3().setFromMatrix4(new T.Matrix4().makeRotationY(-b.ry))
 const r=k.rng(1011)
 const grain=k.tex(256,256,(g,w,h)=>{
    const p=g.createImageData(w,h)
    const turns=Array.from({length:w},(_,x)=>x*tau/w)
    const pulseX=turns.map(u=>sin(4*u)),grainX=turns.map(u=>sin(7*u)*.55)
    paintRows(k,g,p,6,(start,end)=>{
     for(let y=start;y<end;y++){
      const v=y*tau/h,pulseY=sin(v*3),grainY=sin(v*13)
      for(let x=0;x<w;x++){
       const i=(y*w+x)*4,u=turns[x],pulse=sin(u*7+2*sin(v+pulseX[x])+pulseY+sin(v*16-u)*.17+.09*r())
       const f=sin(v*47+2*sin(7*u+v)+grainY)*.42+.58*sin(v*117+sin(u*2+v*3)*2+grainX[x])
       p.data[i]=r()*244
       p.data[i+1]=128+sin(u*10+v*4)*12+sin(u*4-v)*31+pulse*17-65*Math.pow(max(0,pulse),18)+21*(r()-.5)
       p.data[i+2]=111+f*87+16*pulse+32*r()
       p.data[i+3]=255
      }
     }
    })
 },true)
 grain.colorSpace=T.NoColorSpace;grain.wrapS=grain.wrapT=T.RepeatWrapping
 // The view hook can skip all of the room-only material batches.
 function guarded(m){m.userData.patrickNave=true;return m}
 guarded(glass)
 function mat(color,mode=1){
    const m=new T.MeshBasicMaterial({color,side:T.DoubleSide})
    m.userData.noShadow=true
    m.customProgramCacheKey=()=> 'patrickNaveV2'
    m.onBeforeCompile=s=>{
      Object.assign(s.uniforms,{patOrigin:{value:origin},patBasis:{value:basis},patGlass:{value:glass.map},patGrain:{value:grain},patMode:{value:mode}})
      const v='varying vec3 vPat,vPatN;uniform mat3 patBasis;uniform vec3 patOrigin;\n'
      s.vertexShader=v+s.vertexShader.replace('#include <project_vertex>',`
           vPat=patBasis*(position-patOrigin);vPatN=patBasis*normal;
           #include <project_vertex>`)
      s.fragmentShader=v+`
      uniform float patMode;
      uniform sampler2D patGrain,patGlass;
      float patEdge(vec2 uv){
        vec2 dist=abs(fract(uv-.5)-.5);
        vec2 dd=fwidth(uv)+.0002;
        vec2 edge=1.-smoothstep(vec2(.001),vec2(.005)+dd*.6,dist);
        edge*=vec2(1.)-smoothstep(vec2(.018),vec2(.081),dd);
        return max(edge.x,edge.y);
      }
      `+s.fragmentShader.replace('#include <opaque_fragment>',`
      {
        vec3 base=outgoingLight;
        vec3 p=vPat, n=normalize(vPatN+vec3(.00001));
        vec3 eye=normalize(patBasis*(cameraPosition-patOrigin)-p);
        if(dot(n,eye)<0.)n=-n;
        vec3 r=reflect(-eye,n);
        float ax=abs(p.x),az=abs(p.z),y=p.y;
        float unit=p.z<0.?7.87:6.85;
        float col=mod(az-8.05+.5*unit,unit)-.5*unit;
        float nearPier=length(vec2(ax-7.42,col));
        float bay=abs(col)-unit*.5;
        float side=abs(ax-6.3);
        float dist=side*side+bay*bay;
        vec3 up=vec3(sign(p.x)*6.3-p.x,11.4-y,-bay*sign(col)*sign(p.z));
        float floorLamps=.04+.19*max(0.,dot(n,normalize(up+vec3(.0001))));
        float fill=1./(1.+.043*dist+.036*(y-11.4)*(y-11.4));
        float gold=1./(1.+.012*(p.z+8.)*(p.z+8.)+.018*ax*ax+.006*(y-7.)*(y-7.));
        float door=1./(1.+.096*ax*ax+.041*(p.z-57.)*(p.z-57.)+.024*y*y);
        float roof=smoothstep(18.,32.,y);
        float glass=smoothstep(17.,23.,y)*(1.-roof);
        vec3 a=abs(n);
        vec2 surface=a.y>.76?p.xz:vec2(a.z>.7?p.x:p.z,y);
        vec3 grit=texture2D(patGrain,surface*.39).rgb;
        vec3 finalColor=vec3(0.0);
        if(patMode>3.5){
          vec2 slab=p.xz/vec2(.735,.93);
          float joint=patEdge(slab);
          vec3 stone=vec3(.753,.699,.608)*(.61+.64*grit.g+.172*grit.x);
          float veining=texture2D(patGrain,p.xz*.23+vec2(.61,.16)*grit.g).g;
          stone*=.88+.27*veining;
          if(ax>1.449&&ax<1.88&&p.z>3.0&&p.z<49.2||abs(az-2.76)<.233&&ax<14.1){
             stone=vec3(.024,.043,.039)*(.9+1.2*grit.g);
          }else if(ax>1.82&&ax<6.15&&p.z>4.0&&p.z<47.25||ax>8.5&&ax<12.5&&p.z>8.05&&p.z<47.25){
             stone=vec3(.24,.19,.13)*(.8+.32*grit.g);
          }else if(ax>13.6||p.z<1.16){
             float tile=mod(floor(slab.x)+floor(slab.y),2.);
             stone*=.54+.22*tile;
          }
          float ao=.39+.31*smoothstep(.5,1.95,nearPier);
          if(p.z>4.0&&p.z<47.25)ao*=1.-.52*smoothstep(1.17,2.,ax)*(1.-smoothstep(6.12,7.,ax));
          vec3 floorBase=stone*(.63+.64*gold+.16*door)*ao*(1.-.61*joint);
          // A rough analytic reflection of the sanctuary, pendants and
          // clerestory. No mirrored second render and no screen-space pass.
          vec3 R=normalize(r+.018*(grit-.5)+.011*(veining-.36));
          vec3 shine=vec3(0.);
          if(R.z<-.02){
             vec2 q=p.xy+R.xy*((-8.-p.z)/R.z);
             float qx=abs(q.x),qy=q.y;
             float fall=1.-smoothstep(13.,28.,qy);
             float radius=abs(qx-2.96);
             float spec=exp(-2.7*radius*radius)*fall;
             float roof=abs(qy-12.+qx*1.47);
             spec+=exp(-.66*roof*roof)*(1.-smoothstep(2.6,4.4,qx));
             shine+=vec3(.94,.55,.19)*spec*.89;
             shine+=vec3(.39,.27,.11)*exp(-.058*dot(q-vec2(0.,3.2),q-vec2(0.,3.2)));
             if(qx<1.25&&qy>3.71&&qy<8.13){
                shine+=vec3(1.32,.98,.41)*exp(-28.*min(qx*qx,(qy-6.79)*(qy-6.79)));
             }
             if(qx<3.1&&qy<4.52){
                float candle=length(vec2(mod(q.x+.235,.47)-.235,(qy-3.58)*.357));
                shine+=vec3(.89,.68,.354)*exp(-112.*candle*candle);
             }
             float through=1.-smoothstep(2.4,3.28,qx);
             float uprights=smoothstep(.01,.14,mod(qx+.041,.57));
             floorBase*=1.-.371*(1.-through)*uprights*fall;
             floorBase*=.78+.22*smoothstep(.02,.086,abs(mod(qy,.36)-.18));
             if(qx<2.8&&qy<7.)shine+=texture2D(patGlass,vec2(.62+.039*q.x,qy*.127),1.35).rgb*.31;
          }
          if(abs(R.x)>.01){
             vec2 q=p.zy+R.zy*((sign(R.x)*6.61-p.x)/R.x);
             float u=mod(abs(q.x)-8.05,unit)-unit*.5;
             float h=abs(q.y-11.);
             float spec=exp(-2.3*u*u-h*h*.83);
             shine+=vec3(2.9,2.16,1.14)*spec;
             if(q.y>19.&&q.y<31.&&abs(u)<2.1)shine+=texture2D(patGlass,vec2(.121+.052*u,(q.y-19.)*.079),2.).rgb*.7;
          }
          if(R.z>.02){
             vec2 q=p.xy+R.xy*((58.-p.z)/R.z);
             shine+=vec3(.63,.75,.92)*(1.-smoothstep(1.45,2.12,abs(q.x)))*(1.-smoothstep(4.3,6.,q.y));
          }
          finalColor=floorBase*.74+shine*(.25+.81*pow(1.-clamp(eye.y,0.,1.),2.))*(1.-.45*joint);
        }else{
        float stain=.836+.211*grit.g+.081*grit.x;
        vec3 stone=base*stain;
        if(patMode>.69&&patMode<1.5){
           vec2 uv=surface/vec2(.86,.369);
           uv.x+=.5*mod(floor(uv.y),2.);
           stone*=1.-.28*patEdge(uv);
        }else if(patMode>1.5&&patMode<2.5){
           stone*=.59+grit.b*.865;
        }
        vec3 ambient=vec3(.263,.216,.184)*(.79+.33*n.y);
        float face=max(0.,dot(n,normalize(vec3(sign(p.x)*.92,.3,-.46))));
        ambient+=vec3(.082,.119,.26)*face*(.56+1.08*glass);
        ambient+=vec3(.309,.271,.181)*(roof*(.51+.24*n.y)+gold*(1.+.44*n.z));
        ambient+=vec3(1.,.783,.54)*fill*(.11+1.68*floorLamps);
        ambient+=vec3(.46,.51,.63)*door*(.68+.57*n.z);
        float shaft=.49+.51*smoothstep(.15,1.67,nearPier);
        float lightDir=.12+.88*max(0.,dot(n,normalize(vec3(-.38,.63,.49))));
        float direct=pow(clamp(dot(r,normalize(up+vec3(.0001))),0.,1.),36.)*fill;
        if(patMode<.62){
           float vein=texture2D(patGrain,surface*.395+surface.yx*vec2(.34,.116)).y;
           stone*=.80+.47*vein;
        }
        float breakUp=texture2D(patGrain,.087*surface).g;
        stone*=.901+.24*breakUp;
        if(patMode<1.52){
          float pilaster=smoothstep(.6,.73,nearPier)*(1.-smoothstep(1.06,1.24,nearPier));
          stone*=1.+.026*pilaster*sin(45.*atan(p.x-sign(p.x)*7.42,col)+8.*grit.g);
        }
        float glint=smoothstep(.61,.97,abs(r.x))*.18+.68*direct+.13*pow(1.-max(0.,dot(n,eye)),3.);
        float ao=.56+.44*smoothstep(0.,.82,y);
        ambient*=ao*shaft*(.54+.76*lightDir);
        float pool=1./(1.+.61*bay*bay+.06*(y-9.)*(y-9.));
        ambient+=vec3(.44,.308,.195)*pool*smoothstep(8.4,15.,ax)*(.47+.53*max(0.,n.y));
        ambient+=vec3(.12,.073,.039)*smoothstep(17.,31.,y)*(.2+.8*cos(p.z*.935));
        vec3 outCol=stone*max(ambient,vec3(.064));
        if(patMode>2.5)outCol+=base*(glint*2.+.39*pow(max(0.,1.-abs(r.y)),5.)+.35*gold);
        else if(patMode>1.5)outCol+=vec3(.17,.115,.072)*glint*ao;
        else outCol+=vec3(.036,.031,.026)*glint;
        finalColor=outCol;
        }
        outgoingLight=finalColor;
      }
         #include <opaque_fragment>`)
    }
    return guarded(m)
 }
 const lit=color=>{const m=new T.MeshBasicMaterial({color,side:T.DoubleSide});m.userData.noShadow=true;return guarded(m)}
 return {
   guarded,glass,ivory:mat(0xf1e3cc),cut:mat(0xd4c2ac),soft:mat(0xfff2da,.55),recess:mat(0x3b3431,1.55),onyx:mat(0x2a2829,1.55),
   gilt:mat(0xc99144,3),brass:mat(0x83613d,3),pipe:mat(0xccbaa1,3),oak:mat(0x653526,2),
   walnut:mat(0x371e17,2),sienna:mat(0x90533b,2),felt:mat(0x753043,2),jade:mat(0x305753,2),
   floor:mat(0xffffff,4),lamp:lit(new T.Color(5.9,4.66,2.82))
 }
}

function nave(k,b,c){
 const {patch,ridge,pointed,dart,T}=c,{box,plane,group,rod,sphere}=k
 const stash=k.shared.patrick
 const {glass,ivory,cut,soft,recess,onyx,gilt,brass,pipe,oak,walnut,sienna,felt,jade,floor,lamp}=
   stash.hall
 const sides=[-1,1],circle=tau/5
 const form=new Map(),pos=new T.Matrix4()
 function mesh(p,i,key){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(i);g.computeVertexNormals()
   if(key)form.set(key,g)
   return g
 }
 // Reusable turned profiles with a flattened side for the medieval
 // clustered shafts, table supports, chandeliers, jambs and pipe mouths.
 function turn(x,y,z,scale,h,path,m,n=10){
   if(scale<.17)n=min(6,n)
   const id=n+':'+path
   let g=form.get(id)
   if(!g){
      const p=[],idx=[]
      for(let j=0;j<path.length;j+=2){
         const r=path[j+1]
         for(let i=0;i<n;i++){
            const a=tau*(i+.5)/n
            p.push(r*cos(a),path[j],r*sin(a))
            if(!j)continue
            const v=j*n/2+i,u=v+(i===n-1?1-n:1)
            idx.push(v-n,v,u,u,u-n,v-n)
         }
      }
      g=mesh(p,idx,id)
   }
   k.add(g,m,pos.makeScale(scale,h,scale).setPosition(x,y,z))
 }
 // A half-round with arrises, swept in the local normal plane.
 function mould(path,r,m,un=[0,0,1],deep=.81){
   const p=[],idx=[]
   for(let i=0;i<path.length;i++){
     const A=path[max(0,i-1)],B=path[min(path.length-1,i+1)],C=path[i]
     const X=B[0]-A[0],Y=B[1]-A[1],Z=B[2]-A[2]
     const U=Y*un[2]-Z*un[1],V=Z*un[0]-X*un[2],W=X*un[1]-Y*un[0]
     const length=Math.hypot(U,V,W)||1,dx=r*U/length,dy=r*V/length,dz=r*W/length
     for(let [a,t] of [[-1,0],[0,1],[1,0]]){
       const d=r*deep*t
       p.push(C[0]+a*dx+un[0]*d,C[1]+a*dy+un[1]*d,C[2]+a*dz+un[2]*d)
     }
     if(i)for(let s=0;s<2;s++){
        const q=i*3+s;idx.push(q-3,q,q+1,q+1,q-2,q-3)
     }
   }
   k.add(mesh(p,idx),m)
 }
 const scotia=[0,.88,.06,1,.17,.94,.27,.83,.32,.82,.34,.95,.4,.97,.46,.8,.94,.8,1,.95]
 const shaft=[0,1,1,.96]
 const crown=[0,.84,.22,.82,.86,1.136,1,1.074]
 const lip=[0,.88,.52,1,1,.83]
 const finial=[0,.025,.48,1,.698,.79,1,.036]
 const disk=[0,.05,.18,.99,.82,1,1,.05]
 const bead=(x,y,z,r,m=soft)=>turn(x,y-r,z,r,r*2,finial,m,7)
 const halo=(x,y,z,r,t,m,n=18)=>{
   let key='halo '+n+':'+t/r,g=form.get(key)
   if(!g){g=new T.RingGeometry(1-t/r,1,n);form.set(key,g)}
   k.add(g,m,pos.makeScale(r,r,1).setPosition(x,y,z))
 }
 function corbel(x,y,z,r,simple){
    const n=simple?6:13
    turn(x,y,z,r,.73*r,crown,cut,n+3)
    const id='foliate '+n
    let g=form.get(id)
    if(!g){
      const p=[],idx=[]
      for(let j=0;j<n;j++){
         let i=0
         const pt=(s,v,l)=>{
             const a=tau*(j+s)/n;p.push(sin(a)*l,v,cos(a)*l)
             return p.length/3-1
         }
         i=pt(-.44,.52,1.06);pt(-.38,.27,1.06);pt(0,.075,.87);pt(.38,.27,1.06)
         pt(.44,.52,1.06);pt(0,.592,1.01);pt(0,.34,1.245);pt(0,.62,1.25)
         for(let a=0;a<6;a++)idx.push(i+a,i+(a+1)%6,i+6)
         idx.push(i,i+6,i+7,i+4,i+7,i+6)
      }
      g=mesh(p,idx,id)
    }
    k.add(g,soft,pos.makeScale(r,r,r).setPosition(x,y,z))
    // Smaller lobes curl back above the lower row of leaves.
    if(!simple){
       const key='foliateTop'+n
       let top=form.get(key)
       if(!top){
          const p=[],idx=[]
          for(let i=0;i<n;i++){
             const pos=(a,r,y)=>{const t=tau*(i+.5+a)/n;p.push(r*sin(t),y,r*cos(t))}
             const j=p.length/3
             pos(-.38,1.074,.511);pos(0,1.059,.273);pos(.38,1.074,.511)
             pos(.216,1.226,.596);pos(-.215,1.226,.596);pos(0,1.294,.488)
             for(let u=0;u<5;u++)idx.push(j+u,j+(u+1)%5,j+5)
          }
          top=mesh(p,idx,key)
       }
       k.add(top,ivory,pos.makeScale(r,r,r).setPosition(x,y,z))
       turn(x,y-.046,z,r*.995,.073,lip,brass,12)
       turn(x,y+.57*r,z,r*1.17,.145,lip,soft,12)
    }
 }
 function pier(x,z,high,wall=false){
    const r=wall?.58:.848,y=wall?9.46:10.72
    turn(x,0,z,r*1.14,1.86,scotia,cut,12)
    turn(x,.54,z,r*.997,1.19,[0,1,1,1],ivory,12)
    turn(x,1.83,z,r*1.14,.166,lip,soft,12)
    turn(x,1.93,z,r*.77,y-1.94,shaft,cut,12)
    const n=wall?7:12
    for(let j=0;j<n;j++){
       const a=tau*j/n,w=(j%3===0?.24:.147)*r
       const X=x+r*.728*sin(a),Z=z+r*.728*cos(a)
       turn(X,1.956,Z,w*1.17,.216,crown,soft,7)
       turn(X,2.11,Z,w,y-2.14,shaft,j%3===0?soft:ivory,7)
    }
    corbel(x,y-.06,z,r,wall)
    if(!high)return
    const sign=-Math.sign(x)
    for(let j=-1;j<=1;j++)turn(x+sign*.68,y+.43,z+j*.161,j?.115:.15,20.95-y,shaft,soft,7)
    corbel(x+sign*.63,21.22,z,.465,true)
 }
 // A composite pointed arch with coffered soffit and projecting orders.
 function arch(x,z,w,y,h,top,depth,rich=true){
    const p=pointed(x,y,w,h,rich?9:6)
    for(let j=1;j<p.length;j++){
       const [a,b]=p[j-1],[u,v]=p[j]
       patch([[a,b,z],[u,v,z],[u,top,z],[a,top,z]],ivory)
       if(depth>0){
         patch([[a,b,z-depth],[a,top,z-depth],[u,top,z-depth],[u,v,z-depth]],cut)
         patch([[a,b,z],[u,v,z],[u,v,z-depth],[a,b,z-depth]],soft)
       if(rich){
          // Extend each archivolt to meet its lower side-aisle vault.
          const A=.25+1.58*(b-y)/h,B=.25+1.58*(v-y)/h,d=z-depth-.225
          patch([[a,b,z-depth],[u,v,z-depth],[u,v-B,d],[a,b-A,d]],cut)
          patch([[a,b-A,d],[u,v-B,d],[u,v,d],[a,b,d]],ivory)
       }
       }
    }
    mould(p.map(([a,b])=>[a,b,z+.023]),rich?.16:.089,soft)
    if(rich){
       mould(pointed(x,y,w+.45,h+.264,8).map(([a,b])=>[a,b,z+.052]),.083,cut)
       mould(p.map(([a,b])=>[a,b,z-depth*.44]),.102,ivory)
       mould(p.map(([a,b])=>[a,b,z-depth*.91]),.121,cut)
    }
 }
 function lancet(x,y,z,w,h,variant,rich=false){
    const spring=y+h*.668,crownH=h*.332
    const arc=pointed(x,spring,w,crownH,9).reverse()
    const ring=[[x+w*.5,y,z],...arc.map(([a,b])=>[a,b,z]),[x-w*.5,y,z]]
    patch(ring,glass,ring.map(([a,b])=>[(variant+.499+(a-x)*.993/w)*.25,.003+.996*(b-y)/h]))
    for(const s of sides){
       box(x+s*(w*.51+.042),y+h*.334,z+.044,.142,h*.67,.285,cut)
       if(rich)turn(x+s*(w*.51+.103),y-.04,z+.153,.097,h*.677,shaft,soft,7)
    }
    mould(arc.map(([a,b])=>[a,b,z+.022]),rich?.192:.148,cut)
    if(rich)mould(pointed(x,spring,w+.41,crownH+.32,8).map(([a,b])=>[a,b,z+.106]),.119,soft)
    box(x,y-.065,z+.076,w+.59,.178,.434,soft)
    for(const s of sides)box(x+s*w/6,y+h*.351,z+.032,.067,h*.689,.079,cut)
    if(rich){
      halo(x,y+.845*h,z+.056,w*.254,.058,soft)
      for(const i of [-1,0,1])ridge(pointed(x+i*w/3,spring,w/3,h*.088,4),z+.078,.089,ivory,.026)
    }
 }
 function upper(w,v=0,short=false){
   const a=w*.778
   box(0,23.205,-.18,w,14.18,.268,ivory)
   box(0,16.3,.083,w,.213,.415,soft)
   box(0,16.615,.066,w,.131,.326,cut)
   const n=short?3:4,d=a/n
   for(let j=0;j<n;j++){
      const x=(j+.5-n*.5)*d,p=pointed(x,18.953,d-.104,1.03,6)
      patch([[x-d*.5+.052,16.72,.001],...p.map(([X,Y])=>[X,Y,.001]),[x+d*.5-.052,16.72,.001]],recess)
      ridge(p,.021,.143,soft,.099)
      turn(x-d*.5,16.704,.108,.082,2.303,shaft,cut,7)
      turn(x-d*.5,18.749,.108,.124,.228,crown,ivory,7)
      halo(x,19.989,.038,.311,.084,soft,10)
   }
   box(0,20.41,.08,w,.154,.387,soft)
   lancet(0,20.871,.031,min(4.66,w*.722),8.57,v)
 }

 // Rib vaults use one pointed section along each axis. Taking the higher
 // section along their intersection keeps the webs coincident with the
 // liernes, including at the varying choir and crossing bay lengths.
 // Folded acanthus blossoms at the lierne joints. A single set of
 // indexed petals serves the smaller off-axis and large crossing bosses.
 function boss(x,y,z,r,center=false){
    const key='boss'
    let g=form.get(key)
    if(!g){
       const p=[],i=[]
       for(let j=0;j<7;j++){
          const t=tau*j/7,a=tau/7*.46
          const pt=(R,T,Y)=>{p.push(R*sin(T),Y,R*cos(T))}
          const n=p.length/3
          pt(.231,t,-.334);pt(.661,t+a,-.734);pt(1.03,t,-.853)
          pt(.661,t-a,-.734);pt(.638,t,-1.096);pt(.841,t,0)
          i.push(n,n+1,n+4,n+1,n+2,n+4,n+2,n+3,n+4,n+3,n,n+4,n+2,n+1,n+5,n+3,n+2,n+5)
       }
       g=mesh(p,i,key)
    }
    k.add(g,center?gilt:soft,pos.makeScale(r,r,r).setPosition(x,y,z))
    turn(x,y-r*1.36,z,r*.566,r*1.37,finial,center?brass:oak,7)
 }
 function vault(U,V,S,H,drop,detail=0,taper=0){
    const height=(u,v)=>{
        const t=min(abs(u),abs(v))
        return S+(H-drop*u*u*u*u-1.892*max(0,taper*v))*sqrt(max(0,(1-t)*(1+.37*t)))
    }
    const pt=(u,v,y=0)=>[u*U,height(u,v)+y,v*V]
    const key=['vault',U,V,S,H,drop,detail,taper].join('|')
    let g=form.get(key)
    if(!g){
       const n=detail===2?8:detail===1?6:4,p=[],idx=[]
       for(let s of sides)for(let t of sides)for(let f of [true,false]){
          let row=p.length/3
          for(let i=0;i<=n;i++){
             const a=sin(i*pi/(2*n))
             for(let j=0;j<=i;j++){
                const q=sin(j*pi/(2*n)),x=f?a:q,z=f?q:a
                p.push(...pt(s*x,t*z))
                const v=row+j
                if(j)idx.push(v-1,v,v-i-1)
                if(j&&j<i)idx.push(v-i-1,v,v-i)
             }
             row+=i+1
          }
       }
       g=mesh(p,idx,key)
    }
    k.add(g,ivory)
    function rib(u,v,f,h,r,b=soft,count=6){
       const p=[]
       for(let n=0;n<=count;n++){
          const t=1-cos(pi*n/(2*count))
          p.push(pt(u+t*(f-u),v+t*(h-v),-.03))
       }
       mould(p,r,b,[0,-1,0],1.36)
    }
    const w=detail===0?.087:.134
    for(let s of sides){
       for(let t of sides){
          rib(s,t,0,0,w,cut)
          if(detail>0){
             rib(s,t,0,t,w+.024,soft)
             rib(s,t,s,0,w+.02,soft)
          }
          if(detail===2){
             // Tiercerons meet the intermediate leaf bosses, with a chain
             // of short linking ribs forming the stars over the aisle.
             rib(s,t,s*.401,t*.22,w*.75,soft)
             rib(s*.401,t*.421,0,t*.964,w*.87,cut,4)
             rib(s*.401,t*.421,s*.596,0,w*.84,cut,4)
             rib(s*.401,t*.421,s*.254,t*.162,w*.75,soft,4)
             rib(s*.254,t*.162,s*.254,0,w*.79,cut,3)
             rib(s*.254,t*.162,0,t*.516,w*.79,cut,3)
             if(t===1)rib(s*.596,0,0,0,w*.83,cut,4)
             const [x,y,z]=pt(s*.401,t*.421)
             boss(x,y-.059,z,.295)
          }
       }
       if(detail===2){
          const [x,y,z]=pt(s*.595,0)
          boss(x,y-.057,z,.253)
       }
    }
    if(detail>0){
       const [x,y,z]=pt(0,0)
       boss(0,y-.119,0,detail===2?.436:.343,detail===2)
       mould([[0,y-.069,-V],[0,y-.069,V]],.116,cut,[0,-1,0])
    }
 }
 function pendant(x,z,h=10.52,top=27.51,big=1){
    rod(x,h+.6,z,x,top,z,.0175*big,recess,5)
    turn(x,h-.17,z,.446*big,.795,[0,.01,.12,.62,.19,1,.56,1,.78,.31,.97,.18,1,.021],brass,12)
    turn(x,h-.21,z,.368*big,.31,disk,lamp,12)
    turn(x,h-.41,z,.091*big,.31,finial,brass,8)
    for(let i=0;i<10;i++){
       const a=i*pi/5
       box(x+.429*big*sin(a),h+.116,z+.429*big*cos(a),.165*big,.195,.073,lamp,a)
    }
 }
 function votives(x,z,large=false){
    const n=large?8:5,r=large?.086:.072,w=(n+1)*r
    box(x,.794,z,w,.139,.416,brass,0,.29)
    for(let s of sides)for(let t of sides){
       box(x+s*(w*.5-.031),.372,z+.161*t,.031,.779-.08*t,.031,brass)
    }
    box(x,.411,z,w,.271,.19,brass)
    for(let j=0;j<3;j++)for(let i=0;i<n;i++){
       const a=x+(i-(n-1)*.5)*r,y=.887+.032*j,b=z+.111-.109*j
       box(a,y,b,.059,.06,.064,felt)
       if((i*7+j*3)%5<=1)turn(a,y+.032,b,.014,.048,finial,lamp,5)
    }
 }
 function reliefs(index){
    const X=index?1:-1
    box(0,1.954,.118,5.259,3.392,.269,cut)
    for(let y of [.55,1.941,3.316])box(0,y,.312,5.479,.153,.248,soft)
    for(let i=-1;i<=1;i++){
       turn(i*1.73-.864,.608,.312,.068,2.694,shaft,ivory,7)
       for(let j=0;j<=1;j++){
          const x=i*1.73,y=.68+j*1.39
          box(x,y+.601,.324,1.539,1.159,.147,cut)
          const t=((i+2)*2+j)*X
          if(t%3!==1){
             box(x-.063,y+.638,.474,.106,1.05,.106,ivory,0,0,.39*X)
             box(x-.16,y+.888,.473,.743,.079,.095,ivory,0,0,.39*X)
          }
          for(let k=-1;k<=1;k++){
             const u=x+.428*k,y0=y+.097,h=.688+.137*sin(t+k)
             turn(u,y0,.573,.183,h,[0,1,.53,.699,.84,.987,1,.39],soft,6)
             turn(u,y0+h,.579,.106,.252,finial,soft,6)
             rod(u+.131,y0+h*.72,.617,u+.208*X,y0+h*.941,.642,.044,ivory,5)
          }
       }
    }
    turn(2.593,.608,.31,.068,2.694,shaft,ivory,7)
 }
 function pieta(){
    // South ambulatory. Both figures are clothed, stylized carvings.
    for(let j=-1;j<=1;j++){
       const x=j*1.156
       const arc=pointed(x,2.791,1.177,.677,7)
       ridge(arc,.126,.112,ivory,.075)
       ridge(pointed(x,2.797,1.018,.558,6),.117,.082,cut,.042)
       turn(x-.567,0,.166,.075,2.791,shaft,soft,9)
       corbel(x-.567,2.691,.086,.104,true)
    }
    turn(1.75,0,.166,.075,2.791,shaft,soft,9)
    box(0,.592,1.083,1.316,1.183,1.06,ivory)
    box(0,1.261,1.08,1.588,.125,1.236,soft)
    for(let s of sides)turn(s*.632,0,1.621,.073,1.22,shaft,cut,9)
    ridge(pointed(0,.784,1.144,.334,6),1.631,.071,soft,.042)
    // Rounded carving sections follow the changing axis of the figures.
    // The individual pleats continue across rows of the mantle.
    const round=new T.SphereGeometry(1,10,7),axis=new T.Vector3(0,1,0)
    const vector=new T.Vector3(),rotation=new T.Quaternion(),origin=new T.Vector3(),size=new T.Vector3()
    function limb(A,B,r,m=soft,d=r){
       const q=vector.set(B[0]-A[0],B[1]-A[1],B[2]-A[2])
       const h=q.length()
       origin.set(A[0],A[1],A[2]).addScaledVector(q,.5)
       k.add(round,m,pos.compose(origin,rotation.setFromUnitVectors(axis,q.normalize()),size.set(r,h/2+r*.47,d)))
    }
    function drape(rows,m=soft,pleats=8){
       const p=[],i=[],n=26
       for(let [y,x,z,rx,rz,t,angle] of rows){
         for(let j=0;j<n;j++){
           const a=tau*j/n,s=cos(a*pleats+angle)*t,o=p.length/3
           p.push(x+sin(a)*(rx+s),y+s*.17,z+cos(a)*(rz+s))
           if(o>=n){
              const b=o+(j+1===n?1-n:1)
              i.push(o-n,o,b,b,b-n,o-n)
           }
         }
       }
       k.add(mesh(p,i),m)
    }
    function face(x,y,z,dir,hood){
       group(x,y,z,dir,()=>{
         sphere(0,.011,0,.107,.148,.104,soft)
         sphere(0,-.046,.043,.082,.087,.071,soft)
         limb([0,.039,.098],[0,-.032,.124],.013,soft,.018)
         for(let s of sides){
            limb([s*.018,.027,.106],[s*.064,.029,.089],.013,ivory)
            limb([s*.016,.012,.106],[s*.059,.009,.094],.006,cut)
            sphere(s*.099,-.017,.009,.013,.034,.027,soft)
            if(!hood)for(let i=0;i<4;i++)sphere(s*(.094+.015*sin(i)),.072-.049*i,.023,.041,.051,.048,ivory)
         }
         limb([-.026,-.061,.109],[.026,-.059,.109],.008,ivory,.012)
         sphere(0,.086,-.014,.124,.096,.125,ivory)
         if(hood){
            for(let s of sides){
              limb([0,.16,.089],[s*.131,.095,.086],.033)
              limb([s*.131,.095,.086],[s*.172,-.133,.072],.046)
              limb([s*.172,-.112,.063],[s*.254,-.244,.008],.053)
            }
            sphere(0,.124,-.052,.157,.086,.145,soft)
         }else{
           for(let s of sides)limb([s*.062,-.075,.062],[s*.022,-.139,.087],.036,ivory)
           for(let j=-2;j<=2;j++)sphere(.036*j,.097,.079,.034,.041,.033,soft)
         }
       })
    }
    const hand=(x,y,z,dir)=>{
       sphere(x,y,z,.046,.067,.034,soft)
       for(let j=-1;j<=1;j++)limb([x+.021*j,y-.034,z],[x+.019*j+.017*dir,y-.084,z+.012],.011)
    }
    // Mantle, folded left knee and veil.
    drape([
       [1.295,.145,.819,.451,.31,.04,0],[1.476,.139,.852,.458,.359,.054,.06],
       [1.78,.153,.869,.398,.34,.063,.201],[1.94,.122,.822,.339,.343,.052,.37],
       [2.131,.128,.799,.211,.164,.016,.82],[2.393,.121,.782,.243,.16,.019,.43],
       [2.45,.092,.828,.219,.171,.01,.19],[2.521,.078,.868,.112,.096,.011,.18],
       [2.553,.076,.899,.089,.088,.005,0]
    ])
    face(.075,2.607,.928,-.36,true)
    sphere(.342,1.984,.978,.189,.219,.214,soft)
    for(let j=0;j<4;j++)limb([-.094,2.327-j*.026,.932],[.208,2.448-j*.062,.978],.019,ivory)
    limb([.331,2.383,.849],[.427,2.134,.903],.126,soft,.121)
    limb([.426,2.121,.923],[.169,2.098,1.159],.095,soft)
    hand(.156,2.075,1.147,-1)
    limb([-.08,2.384,.854],[-.187,2.168,1.067],.109,soft,.131)
    hand(-.202,2.17,1.096,1)
    // The second figure leans against the lap. Keep the garment draped
    // over both torso and legs.
    drape([
      [1.307,-.14,1.206,.279,.207,.031,0],[1.378,-.134,1.262,.288,.221,.035,.32],
      [1.527,-.19,1.212,.216,.183,.031,-.34],[1.671,-.251,1.191,.148,.116,.019,-.6],
      [1.862,-.265,1.196,.192,.123,.012,-.95],[1.979,-.26,1.161,.211,.123,.019,-.42],
      [2.031,-.224,1.157,.143,.117,.017,-.21],[2.106,-.219,1.148,.078,.088,.009,0]
    ],soft,6)
    face(-.203,2.152,1.167,.552,false)
    limb([-.126,1.387,1.279],[.351,1.49,1.203],.153)
    limb([.36,1.437,1.284],[.01,1.385,1.472],.083)
    limb([.003,1.387,1.469],[-.102,1.371,1.519],.045)
    limb([-.431,1.924,1.153],[-.513,1.682,1.201],.072)
    limb([-.511,1.704,1.184],[-.505,1.432,1.319],.055)
    hand(-.515,1.412,1.339,1)
    limb([-.112,1.964,1.184],[.196,2.008,1.172],.061)
    limb([.196,2.007,1.176],[.082,2.151,1.242],.052)
    hand(.059,2.174,1.22,-1)
    for(let j=0;j<4;j++)limb([-.372,1.841+j*.036,1.279],[-.114,1.925+j*.03,1.287],.015,ivory)
    for(let j=-2;j<=2;j++){
       const X=.406+.069*j
       sphere(X,1.345,1.479,.069,.048,.051,jade)
       sphere(X-.034,1.391,1.485+.027*sin(j),.058,.05,.049,felt)
    }
    box(0,.557,1.931,.949,.089,.273,oak)
    box(0,.114,1.938,.916,.083,.369,walnut)
    for(let s of sides)box(s*.425,.283,1.925,.061,.569,.219,oak)
    votives(-1.423,1.534,true)
 }
 function baptism(){
    // Dark timber canopy and polygonal stone font.
    box(0,.094,1.093,4.86,.182,2.08,ivory)
    turn(0,.161,1.211,.348,.806,scotia,cut,8)
    turn(0,.894,1.211,.473,.39,[0,.48,.477,.98,.84,1,1,.87],ivory,8)
    turn(0,1.281,1.211,.398,.038,disk,jade,8)
    for(let s of sides)for(let t of sides){
       const x=s*1.316,z=1.062+t*.819
       turn(x,.188,z,.087,3.309,shaft,oak,8)
       turn(x,3.204,z,.176,.25,crown,sienna,8)
       turn(x,3.476,z,.129,1.116,finial,sienna,7)
    }
    for(let z of [.279,1.902]){
       box(0,3.445,z,2.968,.211,.304,oak)
       for(let j=-2;j<=2;j++)ridge(pointed(j*.501,3.012,.464,.416,4),z,.093,sienna,.061)
    }
    turn(0,3.476,1.043,1.536,1.816,[0,1,.483,.636,1,.041],oak,8)
    turn(0,5.208,1.041,.087,.496,finial,gilt,7)
 }
 function shrine(index){
    const wood=index%3===0,m=wood?oak:index%3===1?soft:cut
    // Marble mensa with a reredos, pierced tracery and votive rack.
    box(0,.114,1.05,4.922,.224,2.062,cut)
    box(0,.724,.98,3.256,1.083,1.02,m)
    box(0,1.329,.991,3.574,.147,1.366,soft)
    box(0,.561,1.522,2.826,.452,.122,cut)
    const arc=pointed(0,2.856,1.351,1.593,7)
    patch([[-.678,1.395,.513],...arc.map(([u,v])=>[u,v,.513]),[.678,1.395,.513]],wood?walnut:recess)
    ridge(arc,.543,.213,m,.146)
    ridge(pointed(0,2.862,1.61,1.85,7),.56,.091,brass,.141)
    for(let s of sides){
       turn(s*.768,1.378,.58,.145,1.67,shaft,m,7)
       turn(s*.768,2.952,.58,.141,.42,finial,gilt,7)
       for(let i=0;i<3;i++){
          const x=s*(1.112+i*.266),Y=1.425,H=.36+.12*(2-i)
          turn(x,Y,1.222,.047,H,disk,ivory,6);bead(x,Y+H,1.222,.049,lamp)
       }
    }
    halo(0,2.86,.585,.261,.033,gilt,15)
    const sign=index%2?1:-1
    turn(0,1.413,.716,.254,1.41,[0,.998,.15,1,.53,.687,.77,.916,.889,.935,.96,.71,1,.483],soft,9)
    turn(0,2.671,.724,.127,.298,[0,.55,.23,.948,.596,1,.843,.839,1,.214],soft,8)
    turn(0,2.911,.68,.131,.194,finial,cut,8)
    for(let j=-2;j<=2;j++)rod(.05*j,2.241,.861,.095*j,1.494,.901-.016*abs(j),.023,soft,4)
    rod(-sign*.163,2.567,.781,-sign*.299,2.554,.859,.077,soft,6)
    rod(-sign*.299,2.554,.859,-sign*.317,2.778,.903,.062,soft,6)
    rod(sign*.19,2.57,.75,sign*.063,2.373,.965,.072,soft,6)
    if(index%2)rod(-sign*.317,1.482,.903,-sign*.317,3.165,.903,.019,brass,5)
    else box(sign*.08,2.351,.979,.195,.252,.071,sienna,0,0,.065)
    if(index%3===1)votives(1.73,1.647)
    for(let i=-2;i<=2;i++)halo(.529*i,.558,1.589,.182,.036,brass,10)
 }
 // Nave and choir use the same arcades but different chapel lengths.
 function bay(s,z0,z1,j,choir){
    const z=.5*(z1+z0),D=z1-z0,d=abs(D),outside=choir?17.91:18.273
    const wing=j===0
    const angle=-s*pi*.5
    group(s*7.17,0,z,angle,()=>{
      arch(0,.015,d,11.04,4.65,16.17,.562)
      upper(d,choir?2:0)
    })
    group(s*11.29,0,z,0,()=>vault(3.755,d*.5,10.73,wing?4.424:4.721,.668,1,wing?Math.sign(z):j===1?-Math.sign(z)*1.157:0))
    if(!wing){
       group(s*14.67,0,z,angle,()=>arch(0,.046,d,9.684,3.614,14.931,.26,false))
       group(s*(outside+14.82)/2,0,z,0,()=>vault((outside-14.82)*.52,d*.501,9.74,3.95,.564))
    }
    if(!wing)group(s*outside,0,z,angle,()=>{
       box(0,7.051,-.088,d,14.102,.174,ivory)
       box(0,.41,.059,d,.839,.241,cut)
       lancet(0,3.634,.032,4.07,8.267,1+(j+(s===1?0:1))%3,true)
       if(s>0&&choir&&j===2)pieta()
       else if(s<0&&!choir&&j===5)baptism()
       else shrine(j+(s>0?3:0))
    })
    if(!choir)pendant(s*6.17,z,10.773,29.76)
    else pendant(s*6.17,z,11.72,29.77)
    if(j===0){
       pier(s*7.42,z0,true)
       pier(s*14.85,z0,true)
    }
    pier(s*7.42,z1,true)
    pier(s*14.85,z1,false,true)
 }
  function southGlass(s){
    // The two end windows each have six lights rising to a rose. Split
    // the atlas across the lower half and model the quatrefoil spandrels.
    const arch=pointed(0,23.831,8.87,5.536,12)
    patch([[-4.435,12.614,.038],...arch.map(([x,y])=>[x,y,.038]),[4.435,12.614,.038]],recess)
    for(let i=0;i<6;i++){
       const x=(i-2.5)*1.431,Y=12.715,h=8.981-1.637*abs(i-2.5)/2.5,S=Y+h
       const a=pointed(x,S,1.299,1.822,7)
       const wall=[[x-.649,Y,.062],...a.map(([a,b])=>[a,b,.062]),[x+.649,Y,.062]]
       const variant=(i+(s<0?1:0))%4,t=i%3
       patch(wall,glass,wall.map(([u,v])=>[(variant+(t+.5+.73*(u-x))/3)*.25,.036+.681*(v-Y)/(h+1.822)]))
       box(x-.713,Y+h/2,.133,.119,h,.178,cut)
       ridge(a,.118,.131,soft,.086)
       halo(x,S+.768,.153,.373,.05,cut,13)
       for(let j of [15.814,18.667])box(x,j,.146,1.314,.057,.095,brass)
    }
    box(4.297,16.497,.122,.149,7.555,.209,cut)
    for(let i of sides){
       box(4.434*i,18.22,.125,.24,11.24,.37,soft)
       for(let n of [0,1]){
          const r=n?.391:.804
          rosette(i*(n?1.902:3.229),n?23.075:22.864,.151,r)
       }
       for(let j=0;j<4;j++){
          const a=.984+j*.34,x=3.27*i*sin(a),y=25.59+3.02*cos(a)
          halo(x,y,.19,.473,.066,ivory,13)
       }
    }
    rosette(0,25.628,.136,2.285)
    mould(arch.map(([x,y])=>[x,y,.146]),.213,soft)
    box(0,12.597,.133,9.46,.199,.423,soft)
 }
 function sideWing(s){
    // The crossing and two transepts follow the exterior's double window
    // rhythm. The choir-end steps and vaulted aisles remain open past them.
    for(let j=0;j<2;j++)k.phases(function crossingVault(){
       const x=7.43+(j+.5)*7.45
       group(s*x,0,0,pi*.5,()=>vault(8.055,3.725,21.01,11.46,2.61,2))
       for(let t of sides)group(s*x,0,t*7.691,t>0?pi:0,()=>{
         arch(0,.022,7.45,11.014,4.77,16.34,.369)
         upper(7.45,t>0?0:2)
       })
    })
    for(let t of sides)k.phases(function sideVault(){
       group(s*18.688,0,t*11.53,0,()=>vault(3.872,3.522,10.41,4.263,.644,1,t*.72))
       group(s*20.389,0,t*14.781,t>0?pi:0,()=>{
         box(0,7.14,-.099,4.483,14.28,.189,ivory)
         if(t<0)box(-2.391*s,7.14,-.617,.231,14.28,1.041,ivory)
         box(0,.42,.075,4.43,.833,.204,cut)
       })
    })
    group(s*22.179,0,0,-s*pi/2,()=>{
       k.phases(function endWindow(){
          box(0,7.312,-.096,29.86,14.624,.188,ivory)
          box(0,22.448,-.081,15.85,15.741,.155,ivory)
          patch([[-7.744,30.244,-.042],[7.744,30.244,-.042],[0,34.74,-.042]],ivory)
          southGlass(s)
       })
       for(let t of sides)k.phases(function wingShrine(){
          lancet(t*11.22,3.71,.021,4.18,8.349,1,true)
          group(t*11.22,0,0,0,()=>t>0?reliefs(s>0):shrine(t+1))
          pier(t*7.437,.059,true)
       })
       k.phases(function oakScreens(){
          // Oak screens and the deep, glazed six-panel transept portals.
          box(0,2.922,.058,5.056,5.844,.366,oak)
          for(let s of sides){
             box(s*1.201,2.711,.291,2.29,5.15,.143,walnut)
             for(let j=0;j<3;j++){
                box(s*1.198,1.064+j*1.659,.377,1.963,1.449,.097,sienna)
                const arc=pointed(s*1.193,1.144+j*1.659,1.701,.503,4)
                ridge(arc,.441,.065,gilt,.045)
             }
             rod(.196*s,.994,.475,.196*s,1.582,.475,.054,brass)
          }
          lancet(0,5.889,.039,4.986,4.22,1,true)
          ridge(pointed(0,5.749,6.36,5.31,8),.309,.446,soft,.204)
          for(let t of sides)turn(t*3.176,0,.223,.251,5.933,shaft,ivory,8)
       })
    })
    k.phases(function wingLights(){
       pendant(12.013*s,0,12.18,29.51,1.17)
       pendant(18.317*s,0,12.18,29.51,1.17)
    })
 }

 function rosette(x,y,z,r){
    const mat=stash.westRose??=(()=>{
      const map=k.tex(448,448,(g,w,h)=>{
         const r=k.rng(192943)
         g.fillStyle='#161226';g.fillRect(0,0,w,h)
         g.translate(w*.5,h*.5)
         const colors=['#86aaff','#a263bc','#5460df','#476ce3','#d05d91','#ad818c','#809fec','#eed1d1']
         for(let j=0;j<16;j++){
            g.rotate(pi/8)
            for(let q=0;q<9;q++){
              const t=q*17.4+49
              g.fillStyle=colors[Math.floor(r()*8)]
              g.beginPath();g.ellipse(0,t,min(18,t*.112),8.15,0,0,tau);g.fill()
              for(let s of sides){
                g.beginPath();g.ellipse(s*t*.127,t,4,7,.36*s,0,tau);g.fill()
              }
            }
            for(let s of sides){
              g.beginPath();g.moveTo(0,33);g.bezierCurveTo(s*8,69,s*48,191,0,207)
              g.strokeStyle='#756772';g.lineWidth=4;g.stroke()
            }
            g.beginPath();g.arc(0,153,18,0,tau);g.strokeStyle='#dbd1ff';g.lineWidth=3;g.stroke()
         }
         for(let i=0;i<8;i++){
           g.rotate(pi/4);g.fillStyle='#b7bdee';g.beginPath();g.ellipse(0,21,5,11,0,0,tau);g.fill()
         }
         g.fillStyle='#f3c796';g.beginPath();g.arc(0,0,10,0,tau);g.fill()
      })
      const m=new T.MeshBasicMaterial({map,color:new T.Color(.54,.93,1.74),side:T.DoubleSide})
      m.userData.noShadow=true
      return stash.hall.guarded(m)
    })()
    k.add(new T.CircleGeometry(r,48).translate(x,y,z),mat)
    halo(x,y,z+.066,r+.312,.333,soft,48)
    halo(x,y,z+.102,r-.135,.107,cut,48)
    for(let j=0;j<16;j++){
       const a=tau*j/16
       rod(x+r*.162*sin(a),y+r*.162*cos(a),z+.083,x+r*.974*sin(a),y+r*.974*cos(a),z+.083,.041,cut,5)
       halo(x+r*.761*sin(a+pi/16),y+r*.761*cos(a+pi/16),z+.081,r*.127,.081,soft,11)
    }
    halo(x,y,z+.102,r*.167,.114,ivory,18)
 }
 function organ(){
    group(0,0,57.8,pi,()=>{
       box(0,18.42,-.071,15.18,26.98,.14,ivory)
       for(let s of sides){
         box(s*4.737,2.49,-.051,5.91,4.98,.102,cut)
         turn(s*2.134,0,.091,.21,5.69,shaft,soft,8)
         group(s*7.398,0,4.54,-s*pi/2,()=>{
           box(0,15.673,-.063,9.31,31.346,.199,cut)
           for(let x of [-1.554,1.54]){
              box(x,1.931,.056,2.42,3.846,.147,oak)
              ridge(pointed(x,3.84,2.76,1.561,7),.172,.218,soft,.129)
              box(x,1.86,.138,.11,3.693,.091,brass)
              for(let t of sides)box(x+t*.512,2.37,.172,.883,2.344,.1,walnut)
           }
         })
         box(0+13.048*s,6.872,9.166,10.722,13.74,.428,cut)
         for(let j=-1;j<=1;j++){
           const X=s*13.025+j*2.931
           box(X,2.727,9.316,2.483,5.45,.357,oak)
           box(X,2.567,9.525,2.103,4.872,.13,walnut)
           ridge(pointed(X,5.431,2.618,1.688,7),9.381,.228,sienna,.19)
           for(const side of sides)box(X+.547*side,2.742,9.601,.922,3.85,.09,sienna)
         }
       }
       ridge(pointed(0,4.76,4.54,1.212,7),.258,.235,soft,.122)
       rosette(0,25.446,.21,4.34)
       box(0,6.47,4.681,15.118,.52,9.181,walnut)
       box(0,6.866,9.167,14.93,.97,.445,oak)
       box(0,7.438,9.204,15.096,.149,.62,sienna)
       box(0,6.32,9.271,14.912,.255,.471,sienna)
       for(let j=-15;j<=15;j++){
          const x=j*.469
          box(x,6.879,9.417,.285,.629,.101,walnut)
          ridge(pointed(x,6.947,.271,.184,3),9.484,.041,sienna,.023)
       }
       for(let j=-6;j<=6;j++){
          const x=j*1.143
          box(x,6.041,4.725,.22,.328,9.113,oak)
          for(let z of [2.791,6.998])turn(x,5.839,z,.079,.096,disk,lamp,8)
       }
       for(let j=-4;j<=4;j++){
          const x=j*1.588,z=6.548-.37*cos(j*2.623),height=18.066+3.04*(1-min(1,abs(x)/5.5))+1.86*(abs(j)%2?0:1),H=height-10
          box(x,(height+8.462)*.5,z-.617,1.653,height-8.462,1.374,walnut)
          box(x,8.923,z+.163,1.69,1.211,.446,oak)
          box(x,9.417,z+.307,1.687,.263,.377,sienna)
          const arc=pointed(x,height-1.61,1.418,1.548,7)
          ridge(arc,z+.316,.194,sienna,.128)
          for(let s of sides){
             turn(x+.753*s,9.367,z+.302,.098,H+.58,shaft,sienna,7)
             turn(x+.745*s,height-.377,z+.287,.158,1.442,finial,sienna,7)
          }
          for(let n=-3;n<=3;n++){
             const d=abs(n)/3,base=9.505+d*.36,X=x+n*.186,Z=z+.212+(1-d)*.314,h=height-base-.252-1.259*d
             turn(X,base,Z,.099,h,[0,.104,.066,.99,.079,1,.087,.51,.092,.96,1,1],pipe,9)
             box(X,base+.081*h,Z+.091,.111,.106,.026,brass)
          }
          turn(x,height-.282,z+.347,.137,1.335,finial,gilt,8)
       }
       box(0,23.19,6.803,.13,2.399,.139,gilt)
       box(0,23.651,6.81,1.323,.115,.147,gilt)
    })
    group(0,0,53.564,0,()=>vault(7.463,4.478,21,11.43,2.683,2))
 }
 function bench(x,z,w,yaw,books){
    group(x,0,z,yaw,()=>{
       box(0,.405,-.031,w,.081,.371,oak)
       box(0,.629,.167,w,.546,.057,oak,0,.142)
       box(0,.931,.209,w+.006,.072,.102,sienna)
       box(0,.277,.256,w-.16,.083,.189,walnut)
       box(0,.663,.248,w-.18,.062,.118,walnut)
       for(let t of sides){
          const x=t*(w*.5-.051)
          box(x,.463,.005,.094,.923,.45,walnut)
          box(x,.977,.021,.114,.121,.474,oak)
          box(x+t*.046,.557,.055,.035,.613,.248,oak)
          box(x,.067,.021,.152,.127,.529,walnut)
          if(books)box(x,.917,.277,.114,.053,.027,gilt)
       }
       if(books)for(let j=-1;j<=1;j+=2){
          const p=j*w*.188
          box(p,.77,.272,.231,.194,.05,j>0?felt:jade,0,.147)
          box(p,.874,.269,.214,.022,.036,ivory,0,.147)
       }
    })
 }
 function seating(s){
    for(let j=0;j<benchZ.length;j++){
       const z=benchZ[j]
       bench(s*3.943,z,4.394,0,(j&1)===0)
       if(z>8.1)bench(s*10.498,z,3.643,0,(j%4)===1)
    }
    for(const x of wingX)for(let t of sides)bench(x*s,t*3.372,4.62,s*pi*.5,false)
 }
 function apse(){
        // The Lady Chapel's closed end lights are visible through the
    // sanctuary. Keep the lower apse and its glazing behind the rail.
    group(0,0,-35.22,0,()=>{
       box(0,9.97,-.171,10.971,19.94,.272,ivory)
       box(0,1.183,.114,10.95,2.397,.535,cut)
       for(let j=-1;j<=1;j++){
          const x=j*3.331,H=12.95-1.59*abs(j)
          lancet(x,2.401,.016,2.826,H,j===0?1:3,true)
          for(let s of sides)turn(x+s*1.529,1.11,.347,.11,H+1.13,shaft,cut,7)
       }
       box(0,16.445,.181,10.99,.198,.466,soft)
       for(let j=-4;j<=4;j++){
          const x=j*1.107,arc=pointed(x,18.533,.93,1.028,5)
          patch([[x-.464,16.568,.027],...arc.map(([a,b])=>[a,b,.027]),[x+.464,16.568,.027]],recess)
          ridge(arc,.051,.128,ivory,.059)
       }
       box(0,20.019,.098,10.98,.357,.527,cut)
       for(let j=-15;j<=15;j++){
          const x=.336*j
          turn(x,.87,.506,.043,2.984,shaft,brass,5)
          turn(x,3.81,.494,.091,.394,finial,gilt,6)
       }
       box(0,3.632,.487,10.37,.114,.124,brass)
    })
    const r=7.427,w=r*2*sin(pi*.1),d=r*cos(pi*.1)
    for(let j=-2;j<=2;j++){
       const a=pi*.2*j,x=d*sin(a),z=-31.66-d*cos(a)
       const left=[r*sin(a-pi*.1),29.68,-31.66-r*cos(a-pi*.1)]
       const right=[r*sin(a+pi*.1),29.68,-31.66-r*cos(a+pi*.1)]
       const top=[0,32.441,-31.66]
       patch([left,right,top],ivory)
       mould([left,top],.189,cut,[0,-1,0])
       group(x,0,z,-a,()=>{
          upper(w,2,true)
          arch(0,.021,w,11.28,4.547,16.29,.41)
          box(0,5.75,-.052,w,11.5,.143,cut)
          lancet(0,2.51,.052,3.12,8.98,1,true)
          if(j!==-2)pier(-w/2,0,true)
          turn(-w/2,16.33,.255,.118,13.312,shaft,soft,8)
       })
    }
    for(let s of sides){
       group(s*12.953,0,-31.506,0,()=>{
          box(0,7.133,-.216,11.13,14.26,.431,ivory)
          lancet(0,3.875,.022,5.726,8.91,1,true)
          shrine(1)
       })
       box(s*5.453,1.71,-18.325,.683,2.199,23.715,oak)
       box(s*5.441,3.699,-19.091,.256,2.797,22.172,walnut)
       for(let i=0;i<21;i++){
          const z=-8.128-i*1.064
          box(s*5.422,5.246,z,.58,.289,.927,sienna)
          turn(s*5.168,2.607,z,.078,2.919,shaft,sienna,7)
          turn(s*5.133,5.43,z,.149,.941,finial,sienna,7)
          box(s*4.829,1.314,z,.796,.647,.888,sienna)
       }
       // The ambulatory side of the choir screen is seen from inches
       // away. Arcaded frames and slats have separate heights and grain.
       group(s*5.947,0,-18.173,s*pi/2,()=>{
          for(let j=0;j<19;j++){
             const x=(j-9)*1.317
             box(x,2.378,.048,1.257,1.121,.099,sienna)
             box(x,2.341,.12,.939,.682,.085,oak)
             const arc=pointed(x,4.155,1.248,.846,5)
             ridge(arc,.093,.117,oak,.082)
             halo(x,4.445,.065,.179,.043,gilt,9)
             box(x-.617,3.29,.064,.123,3.449,.168,sienna)
             for(let k=-2;k<=2;k++)box(x+k*.192,3.614,.017,.047,1.267,.077,oak)
          }
          for(let y of [1.868,2.927,4.201,5.003])box(0,y,.042,24.983,.109,.224,oak)
       })
       box(s*6.187,1.177,-15.324,.284,.958,30.723,cut)
       box(s*6.177,1.712,-15.325,.368,.138,30.792,soft)
    }
    turn(0,31.771,-31.671,.364,.65,finial,brass,12)
 }
 function sanctuary(){
    // Six marble risers, a carved rail with a central gate, and the
    // separate, gilded bronze ciborium over the high altar.
    for(let j=0;j<6;j++){
       const z=1.06-.344*(j+.5),h=(j+1)*.148
       box(0,h*.5,z,12.678,h,.344,cut)
       box(0,h-.021,z+.132,12.701,.047,.123,ivory)
    }
    box(0,.45,-16.265,12.677,.893,30.522,ivory)
    for(let j=-6;j<=6;j++){
       const x=j*.909
       box(x,1.396,-1.399,.913,1.006,.227,ivory)
       const arc=pointed(x,1.434,.66,.344,4)
       ridge(arc,-1.25,.072,gilt,.029)
       for(let s of sides)turn(x+s*.331,.977,-1.212,.038,.46,shaft,cut,6)
       turn(x,1.003,-1.172,.106,.55,finial,cut,8)
    }
    box(0,1.954,-1.39,11.95,.14,.329,soft)
    box(0,1.029,-2.583,6.507,.266,2.489,felt)
    box(0,1.56,-2.771,3.58,.894,1.156,soft)
    box(0,2.094,-2.791,3.934,.173,1.335,ivory)
    halo(0,1.647,-2.18,.343,.032,gilt)
    box(0,1.633,-2.16,.042,.549,.044,gilt);box(0,1.714,-2.161,.341,.048,.045,gilt)
    for(let s of sides){
       for(let j=0;j<3;j++){
         const x=s*(2.291+.31*j),h=1.51+.181*j
         turn(x,.887,-3.333,.135,h,scotia,brass,8)
         turn(x,.887+h,-3.333,.053,.612,shaft,ivory,8)
         bead(x,1.574+h,-3.333,.082,lamp)
       }
    }
    group(0,0,-8.923,0,()=>{
       box(0,1.144,0,6.42,.522,4.53,jade)
       box(0,1.977,.068,3.746,1.244,1.186,soft)
       box(0,2.639,.068,3.913,.156,1.372,ivory)
       for(let j=-3;j<=3;j++){
          const x=j*.47
          turn(x,2.722,0,.076,.454,lip,gilt,8)
          turn(x,3.161,0,.043,.327,shaft,soft,7)
          bead(x,3.574,0,.083,lamp)
       }
       box(0,5.731,-.72,.142,4.39,.157,gilt)
       box(0,6.794,-.714,2.386,.152,.163,gilt)
       for(let s of sides)for(let t of sides){
          const x=2.79*s,z=1.957*t
          turn(x,1.377,z,.401,2.257,scotia,brass,10)
          turn(x,3.538,z,.191,4.91,shaft,gilt,10)
          for(let n of sides)turn(x+n*.147,3.538,z+.09,.051,4.906,shaft,brass,6)
          turn(x,8.249,z,.389,.553,crown,gilt,10)
          turn(x,8.757,z,.223,4.224,[0,1,.56,.89,.62,1.28,.91,.32,1,.026],gilt,7)
          turn(x,12.43,z,.179,.91,finial,brass,6)
          mould([[x,8.811,z],[x*.498,11.718,z*.51],[0,16.675,0]],.122,gilt,[0,0,1],1.46)
       }
       for(let n=0;n<4;n++)group(0,0,0,n*pi*.5,()=>{
          const w=n%2?3.913:5.581,z=n%2?2.792:1.957
          const p=pointed(0,8.706,w,3.65,9)
          mould(p.map(([u,v])=>[u,v,z]),.191,gilt)
          ridge(pointed(0,8.706,w-.37,3.283,9),z,.127,brass,.093)
          for(let j=1;j<p.length-1;j++){
             const [x,y]=p[j]
             turn(x,y,z,.119,.558,finial,gilt,6)
             turn(x*.89,y-.688,z,.098,.315,finial,brass,6)
          }
          for(let j=-4;j<=4;j++){
             const x=w*j*.109,y=12.117-abs(j)*.466,h=3.796-.571*abs(j)
             turn(x,y,z,.068,h,shaft,gilt,6)
             turn(x,y+h,z,.145,1.176,finial,gilt,7)
          }
          mould([[0,12.27,z],[0,14.58,z*.83],[0,17.08,0]],.101,brass)
       })
       turn(0,12.295,0,.648,5.261,[0,.905,.12,1,.86,.19,1,.041],brass,9)
       turn(0,16.992,0,.241,1.841,finial,gilt,10)
       box(0,18.781,0,.094,1.174,.104,gilt)
       box(0,18.98,0,.867,.102,.12,gilt)
    })
 }

 function floorplan(){
    // No duplicated coplanar faces at the two cross aisles or sill.
    box(0,-.119,53.729,15.132,.238,9.178,floor)
    box(0,-.117,32.07,37.041,.234,34.14,floor)
    box(0,-.119,0,45.239,.238,30,floor)
    box(0,-.116,-25.384,36.071,.232,20.768,floor)
    box(0,.013,59.016,3.582,.028,1.402,cut)
    for(let s of sides){
       box(2.041*s,2.615,58.519,.525,5.23,1.468,ivory)
       // Upper light and soffit behind the bronze lintel.
       box(s*1.795,5.142,58.231,.257,.291,1.579,cut)
    }
    box(0,5.489,58.245,3.975,.885,1.447,ivory)
    box(0,.011,46.92,2.72,.022,5.31,jade)
    turn(0,.002,39.36,.571,.013,disk,brass,36)
    turn(0,.017,39.36,.517,.014,disk,walnut,36)
    for(let i=0;i<12;i++){
      const a=tau*i/12
      box(.291*sin(a),.033,39.36+.291*cos(a),.058,.008,.29,gilt,a)
    }
    turn(0,.032,39.36,.168,.018,disk,brass,18)
 }
 k.phases(floorplan,organ)
 for(let s of sides)k.phases(function transept(){sideWing(s)},function pews(){seating(s)})
 for(let zs of [naveZ,apseZ]){
    for(let j=0;j<zs.length-1;j++){
       const z0=zs[j],z1=zs[j+1],z=.5*(z0+z1),d=abs(z0-z1)
       k.phases(function upperVault(){group(0,0,z,0,()=>vault(7.457,d*.5,21,11.43,2.683,2))})
       for(let s of sides)k.phases(function aisle(){bay(s,z0,z1,j,z<0)})
    }
 }
 k.phases(function crossing(){
       for(let s of sides){
       const spandrel=t=>{
          const v=abs(t),h=sqrt(max(0,(1-v)*(1+.37*v)))
          return [[s*7.456,20.94+8.692*h,8.056*t],[s*7.456,21.17+11.521*h,8.056*t]]
       }
       for(let j=-12;j<12;j++){
          const [a,b]=spandrel(sin(j*pi/24)),[c,d]=spandrel(sin((j+1)*pi/24))
          patch([a,c,d,b],cut)
       }
    }
    vault(7.452,8.051,21,11.43,2.683,2)
   pendant(0,0,26.81,32.38,1.95)
 },apse,sanctuary)
}

// The Houses on Madison Avenue. The 51st Street rectory has a recessed return.
function houses(k,c){
 const {near,far,marble,patch,pinnacle,ridge,pointed,gable}=c
 const {box,plane}=k
 const glass=0x2f3638
 function frontage(span,n,door,offset){
   box(0,1.04,.037,span-.037,2.08,.223,dove)
   for(let y of [2.03,6.18,10.09,13.91])box(0,y,.115,span,.192,.425,stone)
   if(near)for(let y of [2.24,6.38,10.36,13.61])box(0,y,.083,span,.072,.259,shade)
   const window=(x,y,z,w,h,rich)=>{
      const p=pointed(x,y+h-.54,w,.54,near?4:2)
      patch([[x+w*.5,y,z],...p.slice().reverse().map(([a,b])=>[a,b,z]),[x-w*.5,y,z]],glass)
      if(!near)return
      ridge(p,z+.012,.19,dove)
      ridge(p,z+.045,.116,stone,.086)
      plane(x,y+h*.52,z+.022,w,.061,0xa19c8d)
      box(x,y,z,w+.32,.116,.262,stone)
      if(rich){
         plane(x,y+h*.421,z+.018,.064,h*.84,stone)
         for(let s of [-1,1])box(x+s*w*.5,y+h*.5-.27,z,.115,h-.54,.201,marble)
      }
   }
   const d=span/n
   for(let j=0;j<n;j++){
      const X=(j+.5-.5*n)*d,main=j===Math.floor(n/2)
      if(door&&main){
         box(X,3.54,.116,3,4.58,.31,0x2e251e)
         if(near){
            for(let i=0;i<8;i++)box(X,.092*(i+1),1.79-.214*i,2.87,.184*(i+1),.215,dove)
            for(let i=0;i<3;i++){
              const arc=pointed(X,5.65,3.23-i*.399,2.89-i*.442,6)
              ridge(arc,.63-i*.16,.324,i===1?shade:white,.151)
              for(let t of [-1,1])box(X+t*(1.61-.199*i),3.52,.488-i*.13,.249,4.47,.47,stone)
            }
            for(let s of [-1,1]){
               pinnacle(X+s*1.611,5.58,.512,.381,2.95)
               box(X+s*.55,3.6,.314,.93,3.9,.109,bronze)
            }
            const a=pointed(X,5.65,2.54,2,6)
            patch(a.reverse().map(([x,y])=>[x,y,.322]),0x302720)
            pinnacle(X,8.53,.67,.31,1.3)
         }
      }else{
         for(let i of [-1,1]){
            window(X+i*.982,2.46,.084,1.43,3.01,true)
            window(X+i*.982,6.76,.084,1.43,2.71,true)
            if(near)plane(X+i*.982,1.07,.161,1.31,1.33,glass)
         }
      }
      if(!main){
         gable(X,13.85,.15,d*.975,3.985)
         window(X+1,10.61,.197,1.43,2.72)
         window(X-1,10.61,.197,1.43,2.72)
         window(X,14.32,.197,1.16,1.85)
         if(near)pinnacle(X,17.75,.16,.234,1.43)
      }else if(door){
         for(let i of [-1,1])window(X+i*.71,10.61,.16,1.19,2.84)
         window(X,14.64,.591,1.18,1.87)
         box(X,15.53,-.47,1.76,2.02,2.02,marble)
         gable(X,16.52,.55,1.98,1.54)
         if(near)flag(k,c,X,9.6,.52,offset<0,offset)
      }else{
         window(X,10.61,.099,1.62,2.92)
      }
   }
 }
 for(let s of [-1,1]){
   const x=s*22.46,z=-61.64,D=s>0?19.61:14.39,H=s>0?20.3:19.5,W=16.64
   box(x,6.96,z+D/2,W,13.92,D,marble)
   if(s<0)box(-25.34,6.96,-44.07,10.65,13.92,6.49,marble)
   const ring=(y,d)=>[[x-W/2+d,y,z+d],[x-W/2+d,y,z+D-d],[x+W/2-d,y,z+D-d],[x+W/2-d,y,z+d]]
   const bottom=ring(13.89,0),top=ring(H,2.78)
   for(let j=0;j<4;j++)patch([bottom[j],bottom[(j+1)%4],top[(j+1)%4],top[j]],slate)
   patch(top,0x788780)
   if(far)continue
   if(s<0)box(-25.34,15.87,-44.4,10.67,4,6.9,slate)
   k.group(x,0,z,pi,()=>frontage(W,3,true,s))
   k.group(x+s*W/2,0,z+(s>0?D:20.75)*.5,s*pi/2,()=>frontage(s>0?D:20.75,3,false,s))
   k.group(x-s*W/2,0,z+D/2,-s*pi/2,()=>frontage(D,3,false,s))
   for(let t of [-1,1])box(x+5.33*t,H-.71,z+D*.62,1.02,4.89,1.06,stone)
 }
}

function flag(k,c,X,Y,Z,us,direction){
 const T=k.T,cache=k.shared.patrick,tag=us?'stars':'holySee'
 const cloth=cache[tag]??=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.9,
  map:k.tex(256,160,(g,w,h)=>{
     g.fillStyle='#faf5e7';g.fillRect(0,0,w,h)
     if(us){
        g.fillStyle='#ad172f'
        for(let i=0;i<13;i+=2)g.fillRect(0,i*h/13,w,h/13)
        g.fillStyle='#143061';g.fillRect(0,0,108,h*7/13)
        g.fillStyle='#fcf9ef'
        for(let i=0;i<9;i++)for(let j=0;j<6-i%2;j++){
           const y=6+9.4*i,x=8+j*18+i%2*9
           g.beginPath()
           for(let t=0;t<10;t++){
              const a=t*pi/5,r=t%2?1.8:3.8
              g.lineTo(x+sin(a)*r,y+cos(a)*r)
           }
           g.fill()
        }
     }else{
        g.fillStyle='#fed331';g.fillRect(0,0,128,h)
        for(let s of [-1,1]){
           g.save();g.translate(192,90);g.rotate(s*.78)
           const ink=s>0?'#9e9285':'#b58f45';g.fillStyle=g.strokeStyle=ink;g.lineWidth=6
           g.fillRect(-3,-39,6,69);g.fillRect(-3,-39,12,13)
           g.beginPath();g.arc(0,32,8,0,tau);g.stroke()
           g.restore()
        }
        g.fillStyle='#d39824'
        for(let j=0;j<3;j++)g.fillRect(181-j*2,45+j*7,22+j*4,4)
     }
  })})
 const dx=.38*direction
 k.rod(X,Y,Z,X+dx,Y+3.81,Z+4.22,.049,bronze,8)
 const point=(u,v)=>[X+dx*(1+.77*u-.5*v)+.17*sin(u*6.5-v*1.4),Y+3.73-v*1.68-u*3-.5*sin(2.8*u),Z+4.16-v*1.912+1.34*u+.19*sin(u*4+v)]
 for(let j=0;j<10;j++)for(let i=0;i<4;i++){
   const a=j/10,b=i/4,uv=[[a,b],[a+.1,b],[a+.1,b+.25],[a,b+.25]]
   c.patch(uv.map(([u,v])=>point(u,v)),cloth,uv.map(([u,v])=>[u,1-v]))
 }
}


function gardens(k,c){
 if(c.far)return
 const {near,marble,T}=c,{box,plane,rod}=k,cache=k.shared.patrick
 const random=k.rng(1834)
 const iron=cache.iron??=new T.MeshStandardMaterial({
   alphaTest:.42,side:T.DoubleSide,map:k.tex(128,256,(g,w,h)=>{
     g.fillStyle='#1a1e1d'
     for(let y of [45,64,227])g.fillRect(0,y,128,4)
     for(let j=0;j<4;j++){
        const x=j*32+16
        g.fillRect(x-2,17,4,239)
        g.beginPath();g.moveTo(x,0);g.lineTo(x+6,17);g.lineTo(x,25);g.lineTo(x-6,17);g.fill()
        g.fillRect(x-5,37,10,4)
     }
     for(let j=0;j<=4;j++){
        g.beginPath();g.arc(j*32,63,16,0,pi);g.lineWidth=2;g.strokeStyle=g.fillStyle;g.stroke()
     }
   })
 })
 iron.map.wrapS=T.RepeatWrapping;iron.map.repeat.set(1.61,1/1.53)
 function enclosure(x,z,yaw,d){
    k.group(x,0,z,yaw,()=>{
       box(0,.186,0,d,.371,.313,dove)
       box(0,.412,0,d,.102,.394,stone)
       plane(0,1.223,0,d,1.53,iron)
       if(!near)return
       for(let j=0;j<=d;j+=2.98)box(j-d/2,1.116,0,.074,1.71,.085,black)
    })
 }
 const arbor=cache.arbor??=new T.MeshBasicMaterial({
   alphaTest:.4,side:T.DoubleSide,map:k.tex(256,256,(g,w,h)=>{
      const rand=k.rng(1959)
      const tones=['#243420','#344628','#374c2b','#536832','#596f36','#6a843b','#799540','#879f47','#95b15f']
      for(let n=0;n<228;n++){
         const a=rand()*tau,r=Math.sqrt(rand())*105
         const x=128+cos(a)*r,y=128+sin(a)*r,v=rand()*4+(225-y)/78
         for(let j=0;j<30;j++){
            const t=rand()*tau,b=rand()*17
            g.fillStyle=tones[Math.floor(min(8,max(0,v+rand()*1.4-b*sin(t)*.15)))]
            g.fillRect(x+b*cos(t),y+b*sin(t),2+rand()*3,3+rand()*3)
         }
      }
   })
 })
 const g=new T.PlaneGeometry(1,1),p=new T.Matrix4(),v=new T.Vector3(),q=new T.Quaternion(),m=new T.Vector3()
 function spray(x,y,z,w,h,a,t){
    q.setFromEuler(new T.Euler(t,a,0,'YXZ'))
    k.add(g,arbor,p.compose(v.set(x,y,z),q,m.set(w,h,1)))
 }
 for(let s of [-1,1]){
    const X=25.2*s
    box(X,.12,36.545,8.88,.254,38.45,0x486334)
    for(let a of [-1,1]){
       enclosure(X,36.545+a*19.225,0,8.88)
       enclosure(X+a*4.44,36.545,pi/2,38.45)
    }
    for(let j=0;j<5;j++){
       const x=X+random()*2-1,z=21.9+j*7.2,h=7+random()*4
       rod(x,.235,z,x,h*.61,z,.157,0x51473c,6)
       for(let n=0;n<(near?14:3);n++){
          const a=n*2.4+.619*j,t=(n+.5)/14
          if(!near){spray(x,h*.63,z,6.76,h*.83,a,-.31);continue}
          const r=1.656*sin(pi*t)
          spray(x+r*cos(a),h*(.45+.506*t),z+r*sin(a),4.83,4.37,a+.71,-.28-.99*random())
          if(n<3)rod(x,h*.301,z,x+1.73*cos(a),h*.551,z+1.73*sin(a),.078,0x51473c,4)
       }
    }
    if(near)for(let n=0;n<31;n++){
       const z=18.3+n*1.203,x=X+3.41*s
       for(let i=0;i<3;i++)spray(x,.583,z,1.74,1.46,i*1.69,i===1?-1.58:-.36)
    }
 }
}

})()
