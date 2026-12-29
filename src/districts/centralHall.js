// Grand Central • the 42nd Street passage, Vanderbilt Hall and Main Concourse.
// Local y=0 at the street. Main hall centre at [0, -10]. All art is generated.
;(()=>{
const sides=[-1,1], F=.075, lift=3.68, run=6.4, start=28.2
const westEast=x=>Math.min(1,Math.max(0,(Math.abs(x)-start)/run))
// Fixture positions are shared by the local collision map and the render
// pass. The 2.9 metre longitudinal aisle remains clear on both balconies.
const gallery=[
  [1,-14.26,1.464,2.984,1.025,'mac'],[1,-10.53,1.464,2.984,1.025,'phone'],
  [1,-2.16,1.49,2.961,1.025,'phone'],[1,2.16,1.49,2.961,1.025,'mac'],
  [1,10.53,1.464,2.984,1.025,'mac'],[1,14.26,1.464,2.984,1.025,'phone'],
  [1,-12.14,6.062,5.78,.91,'mac'],[1,12.14,6.062,5.78,.91,'phone'],
  [-1,-11.87,1.144,7.68,1.247,'pasticceria'],
  [-1,-15.28,5.929,1.64,1.474,'table'],[-1,-12.85,5.929,1.64,1.474,'table'],
  [-1,-10.42,5.929,1.64,1.474,'table'],[-1,-7.99,5.929,1.61,1.474,'table'],
  [-1,11.78,1.173,6.8,.97,'machines']
]
function walk(x,z,eyeY){
  if(Math.abs(x)<42 && z<40.99 && z>-28.36){
    const lower=window.WhisperingGallery?.walk(x,z,eyeY)
    if(lower!==undefined)return lower
    const stairs=Math.abs(z+10)<7.18||Math.abs(x)>=start+run
    return F+(stairs&&Math.abs(z+10)<18.36?lift*westEast(x):0)
  }
  if(Math.abs(x)<10&&z<58&&z>=40.99)return .034
}
// The gallery and the Oyster Bar run directly below the ticket offices,
// bridge and waiting room. Their fixtures need level-aware collision.
let upperWalls
function walls(rect){
  if(window.WhisperingGallery)return perimeter(rect)
  return perimeter(rect).concat(fittings(rect),[Array.from({length:20},(_,i)=>[2.31*Math.cos(i*Math.PI/10),-10+2.31*Math.sin(i*Math.PI/10)])])
}
function perimeter(rect){
  const a=[rect(0,-35.82,89.75,15.36),rect(0,-27.62,56.48,1.62)]
  for(const s of sides){
    a.push(rect(43.35*s,-2.5,3.25,52),rect(s*19.54,39.88,32.9,2.22))
    if(s<0&&window.CentralArcade)a.push(rect(-41.68,31.46,2.75,19),rect(-35.839,31.46,.586,19))
    else a.push(rect(s*39.31,31.46,7.47,19))
  }
  return a
}
function fittings(rect){
  const a=[]
  for(const s of sides){
    if(!window.WhisperingGallery)a.push(rect(s*24.15,15.6,35.8,15.4))
    a.push(rect(s*16.85,7.46,21.5,2.21),rect(s*31.42,-10,6.93,6.39),
      rect(s*6.07,15.69,.39,14.87))
    for(const j of sides){
      a.push(rect(s*31.45,-10+j*7.19,6.77,.46),rect(s*31.45,-10+j*3.41,6.77,.4),
        rect(s*34.68,-10+j*12.79,.49,11.57))
    }
  }
  for(const x of [-32,-16,16,32]){
    a.push(rect(x,37.75,1.15,2.09),rect(x,23.41,1.18,2.07))
  }
  for(const x of [-26,-15,15,26])for(const z of [27.1,34.9])a.push(rect(x,z,5.7,.93))
  for(const x of [-31.6,-9.36,9.36,31.6])for(const z of [26.5,35.5])a.push(rect(x,z,.78,.78))
  for(const [s,x,z,w,d] of gallery)a.push(rect(s*(41.93-z),-10+s*x,d+.098,w+.078))
  return a
}
function block(x,z,eyeY){
  if(!window.WhisperingGallery||Math.abs(x)>44.98||z< -28.45||z>41.12)return false
  const lower=window.WhisperingGallery.block(x,z,eyeY)
  if(lower!==undefined)return lower
  if(x*x+(z+10)*(z+10)<5.3361)return true
  upperWalls??=fittings((x,z,w,d)=>[x-w/2,z-d/2,x+w/2,z+d/2])
  for(const a of upperWalls)if(x>a[0]&&z>a[1]&&x<a[2]&&z<a[3])return true
  return false
}
// Separate the station's private batches from its street shell once per
// streamed group. A viewer in Pershing Square can still see through the
// arcade while the platform level and most of the incline stay occluded.
const sections=new WeakMap()
function prepareView(group,eye,site){
  if(!group)return
  let layers=sections.get(group)
  if(!layers){
    // Near groups only. Every material used in a terminal room is tagged
    // at build time. Untagged geometry belongs to the exterior shell.
    const near=group.children.some(m=>m.material?.userData?.terminalLayer)
    layers={state:-1,meshes:near?group.children.filter(m=>m.isMesh):[]}
    sections.set(group,layers)
  }
  if(!layers.meshes.length)return
  const [x,z]=site.toLocal(eye.x,eye.z),a=Math.abs(x),y=eye.y-site.Y
  const arcade=z>35&&z<235&&a<14+Math.max(0,z-39)*.65&&y<12+Math.max(0,z-50)*.163
  const shuttle=x< -31.12&&x> -62.73&&z>19.64&&z<81.41&&y<8.22
  const inside=a<45.4&&z> -32.33&&z<43.45&&y<42.4
  // Trace the cone through the 6 m door at z=39 and the opening at the
  // far end of the bridge at z=8.3. Off-axis views of the entrance need
  // Vanderbilt Hall but cannot see the Main Concourse behind it.
  const basement=inside&&y<-.13
  const enclosed=basement&&(z<10.91||z>22.29)
  const boarding=!!window.CentralTracks&&z< -26.036&&z> -131&&a<8.77&&y>-.341&&y<5.031
  const tracks=boarding||inside&&y<3.533+(z+28)*.156&&z<12&&a<4.04+(z+28)*1.481&&y>.414
  const hall=inside&&!enclosed||arcade&&a<4.11+Math.max(0,z-39)*.332||boarding
  if(tracks)window.MetroNorth?.stationView('central',eye,site)
  const ramps=inside&&y<22||arcade&&a<4.6+Math.max(0,z-39)*.629||shuttle
  const lower=ramps&&(y<.42||z>10&&z<22&&a<33.3)
  const state=(inside||arcade||shuttle?1:0)|(ramps?2:0)|(lower?4:0)|(hall?8:0)|(basement||boarding?0:16)|(tracks?32:0)
  if(layers.state===state)return
  layers.state=state
  for(const mesh of layers.meshes)mesh.visible=!!((mesh.material.userData.terminalLayer||16)&state)
}
function build(k,b){
 const {T,group}=k, pi=Math.PI, tau=2*pi, {sin,cos,sqrt}=Math
 const cache=k.shared.gctHall ||= {}, rand=k.rng(1913)
 const phase=k.phases||(fn=>fn())
 let atlas,windows,rosette,bronzeWindows,portals
 const pearl=0xe7d3b9,sand=0xd1b497,buff=0xb2997f,pale=0xf6e7cc,wood=0x63412d,
    umber=0x685140,dusk=0x392f28,black=0x1a1c1e,brass=0xcd9d53,metal=0x93622d
 const transform=new T.Matrix4().makeRotationY(b.ry).setPosition(b.x,k.height?.(b.x,b.z)||0,b.z).invert()
 // Local diffuse bounce and gallery light. The floor projects the main sources
 // onto polished stone from the current viewpoint, without a second scene pass.
 function material(id,body,init={}){
   if(cache[id])return cache[id]
   const m=new T.MeshBasicMaterial({vertexColors:true,...init})
   m.userData.noShadow=true
   m.customProgramCacheKey=()=> 'gct-hall-'+id
   m.onBeforeCompile=q=>{
     q.uniforms.gctWorld={value:transform}
     const pre='uniform mat4 gctWorld; varying vec3 gctP; varying vec3 gctN;\n'
     q.vertexShader=pre+q.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       gctP=(gctWorld*modelMatrix*vec4(position,1.)).xyz;
       gctN=mat3(gctWorld*modelMatrix)*normal;
     `)
     q.fragmentShader=pre+`
       float gctHash(vec2 v){vec3 p=fract(vec3(v.xyx)*vec3(.1031,.1030,.0973));p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
       float gctNse(vec2 u){vec2 i=floor(u),t=fract(u);t=t*t*(3.-2.*t);return mix(mix(gctHash(i),gctHash(i+vec2(1,0)),t.x),mix(gctHash(i+vec2(0,1)),gctHash(i+vec2(1)),t.x),t.y);}
       float radial(vec2 v){return 1./(1.+dot(v,v));}
     `+q.fragmentShader.replace('#include <opaque_fragment>',`
       vec3 P=gctP+vec3(0.,0.,10.);
       vec3 N=normalize(gctN);
       vec3 eye=(gctWorld*vec4(cameraPosition,1.)).xyz;
       vec3 eyeRay=normalize(gctP-eye);
       vec3 reflected=reflect(eyeRay,N);
       float ax=abs(P.x),az=abs(P.z);
       ${body}
       #include <opaque_fragment>
     `)
   }
   return cache[id]=m
 }
 const stone=material('ashlar',`
    vec2 u=vec2(abs(N.z)>.6?P.x:P.z,P.y);
    if(abs(N.y)>.61)u=P.xz;
    float q=gctNse(u*2.3), t=gctNse(u*19.);
    vec2 tile=(u+vec2(mod(floor(u.y/.51),2.)*.49,0.))/vec2(1.12,.51);
    vec2 joint=abs(fract(tile+.5)-.5);
    float seam=1.-smoothstep(.002,.014,min(joint.x*2.,joint.y));
    vec3 shade=vec3(.356,.281,.214)*(.92+.29*N.y+.11*N.z-.062*N.x);
    float nearEnd=smoothstep(19.,42.,ax);
    float windows=nearEnd*(.16+.7*smoothstep(6.,18.,P.y));
    float vault=radial(vec2((az-18.)*.31,(P.y-23.)*.83));
    float island=radial(vec2((az-16.9)*.55,(P.y-4.77)*.44));
    float overhead=radial(vec2((az-16.9)*.53,(P.y-20.42)*.51));
    float hall=float(P.z<20.);
    float foyer=radial(vec2((mod(P.x+6.,12.)-6.)*.33,(P.y-10.1)*.29));
    float lighting=radial(vec2((mod(P.x+8.125,16.25)-8.125)*.69,(P.y-11.3)*.55));
    float sconces=radial(vec2((mod(P.x+4.135,8.27)-4.135)*1.35,(P.y-3.64)*1.04));
    float day=radial(vec2((ax-39.)*.71,(mod(P.z+5.89,11.78)-5.89)*.5));
    shade+=hall*(vec3(.4,.571,.96)*(.54*windows+vault+day*.64)+vec3(1.52,1.024,.49)*(.891*overhead+.38*island+.42*lighting+.39*sconces));
    shade+=(1.-hall)*vec3(.78,.55,.28)*(.05+foyer*.91);
    float n=.831+.11*q+.06*t+.119*gctHash(floor(tile));
    n*=1.-.253*seam*(1.-smoothstep(8.,25.,distance(gctP,eye)));
    n*=.49+.51*smoothstep(0.,1.12,P.y);
    n*=1.-.32*hall*radial(vec2((P.y-18.94)*1.88,(az-18.)*.69));
    n*=1.-.33*hall*radial(vec2((P.y-5.86)*2.,(az-19.9)*.69));
    n*=1.-.42*radial(vec2((P.y-2.76)*3.,(P.z-16.53)*.95));
    n*=1.-.21*radial(vec2((P.y-7.81)*2.,(ax-41.3)*1.26));
    n*=1.-.21*radial(vec2((P.y-2.24)*2.2,(ax-34.25)*2.2));
    vec2 vv=u*vec2(.53,1.)+q*.09;
    float vein=1.-smoothstep(.018,.063,abs(gctNse(vv)-.44));
    n*=1.-.085*vein;
    // Cast recess on the ticket banks, window-pier returns and lower
    // wainscot. Contact grime lies in the mortar, not over the ornament.
    float reveal=1.-smoothstep(.0,1.06,abs(ax-41.82));
    float panelling=1.-smoothstep(.02,.215,abs(az-17.1));
    float pier=mod(P.x+4.135,8.27)-4.135;
    float pocket=1.-smoothstep(.05,.59,abs(abs(pier)-2.02));
    n*=1.-.268*hall*reveal*radial(vec2((P.y-7.55)*1.65,0.));
    n*=1.-.21*panelling*pocket*(1.-smoothstep(2.92,4.1,P.y));
    n*=1.-.194*hall*radial(vec2(max(0.,30.-ax)*.46,(P.y-3.59)*1.12));
    n*=.875+.109*smoothstep(.21,3.64,P.y)+.038*clamp((P.y-8.)*.117,0.,1.);
    vec3 amber=vec3(1.033,.954,.865);
    vec3 cool=vec3(.932,.994,1.045);
    shade*=mix(amber,cool,clamp(windows*(.7+.3*N.y)+.133,0.,1.));
    outgoingLight*=shade*n;
 `)
 const trim=material('metal',`
    float up=smoothstep(-.3,.55,reflected.y);
    float glow=pow(max(0.,dot(reflected,normalize(vec3(sign(reflected.x),.66,.1)))),10.);
    float azimuth=dot(reflected,normalize(vec3(.2,.33,sign(reflected.z))));
    float strip=pow(max(0.,azimuth),26.);
    float rim=pow(max(0.,1.-abs(dot(eyeRay,N))),3.);
    outgoingLight*=.198+.844*up+.274*N.y+.76*rim+2.46*(glow+strip);
    // Broken reflections of the tall window bays across the polished
    // kiosk, without loading a separate reflection probe or cubemap.
    if(ax<2.5&&az<2.5){
       float gild=smoothstep(.39,.57,diffuseColor.r);
       float sky=reflected.y;
       float bars=smoothstep(.32,.41,abs(fract((reflected.x+reflected.z)*7.)-.5));
       float stripe=radial(vec2((sky-.069)*35.,0.))+radial(vec2((sky-.654)*49.,0.));
       float env=1.02-.75*bars;
       outgoingLight*=.42+.34*env;
       outgoingLight+=gild*vec3(1.23,.87,.42)*(stripe*env+.38*glow);
    }
    outgoingLight+=vec3(.105,.085,.043)*rim;
 `)
 const boothGlass=material('bevel',`
    vec3 R=reflected;
    float grazing=pow(1.-clamp(abs(dot(eyeRay,N)),0.,1.),3.);
    vec2 win=R.zy/max(.12,abs(R.x));
    float source=(1.-smoothstep(.088,.125,abs(mod(win.x+.178,.356)-.178)))*smoothstep(.09,.23,win.y)*(1.-smoothstep(.57,.72,win.y));
    float panes=1.-.83*step(.45,abs(fract(win.x*32.)-.5));
    float trimLine=radial(vec2((R.y-.484)*29.,0.))+.45*radial(vec2((R.y-.094)*73.,0.));
    float aperture=source*panes;
    outgoingLight=vec3(.025,.068,.057)+vec3(.55,.67,.73)*aperture+vec3(.816,.617,.26)*trimLine;
    diffuseColor.a=.18+.32*grazing+.21*aperture;
 `,{transparent:true,depthWrite:false})
 const floorMat=material('terrazzo',`
    vec2 u=P.xz;
    vec2 tile=u/vec2(1.16,.93);tile.x+=mod(floor(tile.y),2.)*.5;
    float grain=mix(gctNse(u*147.),.5,smoothstep(.008,.058,length(fwidth(P.xz)))),n=gctNse(u*2.7);
    float veining=gctNse(u*vec2(9.,18.)+n*5.);
    vec2 joint=abs(fract(tile+.5)-.5);
    vec2 aa=max(vec2(.003),fwidth(tile));
    float gap=1.-smoothstep(0.,1.,min(joint.x/aa.x,joint.y/aa.y));
    vec3 base=outgoingLight*(.77+.09*n+.08*grain+.08*veining+.111*gctHash(floor(tile)));
    base*=1.-gap*min(.55,.004/max(aa.x,aa.y));
    float hall=float(P.z<18.32);
    float border=smoothstep(.88,2.8,min(41.9-ax,18.33-az));
    float booth=smoothstep(1.68,3.53,length(u));
    vec3 wash=vec3(.269,.188,.134);
    wash+=vec3(.128,.181,.263)*hall*(.46+.48*border)*(.67+ax*.013);
    float spill=radial(vec2((mod(P.x+6.,12.)-6.)*.33,(P.z-40.)*.42));
    wash+=vec3(.86,.63,.39)*(.91*spill+(1.-hall)*.081);
    float bands=1.-smoothstep(3.02,5.5,abs(mod(P.z+.337*P.x+5.9,11.8)-5.9));
    float sweep=smoothstep(-26.,16.,P.x)*(1.-smoothstep(26.,35.,P.x));
    wash+=hall*vec3(.189,.192,.205)*bands*sweep;
    wash+=hall*vec3(.21,.124,.058)*radial(vec2((mod(P.x+8.125,16.25)-8.125)*.36,(az-15.4)*.41));
    vec3 d=reflected+vec3(n-.5,veining-.5,grain-.5)*.016;
    vec3 edge=P+d*((42.*sign(d.x)-P.x)/(d.x+.00001));
    float row=abs(mod(edge.z+6.07,12.14)-6.07);
    float window=(1.-smoothstep(3.5,5.,row))*(1.-smoothstep(15.,19.,abs(edge.z)));
    window*=smoothstep(6.,12.,edge.y)*(1.-smoothstep(24.,30.,edge.y));
    edge=P+d*((18.29*sign(d.z)-P.z)/(d.z+.00001));
    float sideW=radial(vec2((edge.y-23.)*.2,(mod(edge.x+8.1,16.2)-8.1)*.16));
    float cornice=radial(vec2((edge.y-20.5)*.51,(mod(edge.x+2.,4.)-2.)*.09));
    float reflectivity=1.-smoothstep(.05,.62,abs(eyeRay.y));
    float ao1=min(border,booth);
    float stairs=length(max(vec2(28.11-ax,az-7.25),0.));
    float deck=abs(34.37-ax);
    float tickets=length(max(vec2(6.17-ax,16.4-P.z),0.));
    float gates=length(max(vec2(ax-28.4,16.86+P.z),0.));
    float shadeD=min(min(stairs,deck),min(tickets,gates));
    float inside=min(35.56-ax,7.85-abs(P.z-41.));
    float ao=hall*min(ao1,smoothstep(-.01,.88,shadeD))+(1.-hall)*smoothstep(0.,1.17,max(inside,6.25-ax));
    if(hall>0. && ax>34.66)ao=border;
    // Buff stone ring enclosing the information drum.
    float radius=length(u);
    float ring=1.-smoothstep(.16,.185,abs(radius-2.37));
    base*=mix(vec3(1.),vec3(.78,.68,.56),ring);
    outgoingLight=base*wash*(.41+.59*ao);
    outgoingLight+=hall*(vec3(.286,.386,.569)*(window+.48*sideW)+vec3(.59,.42,.23)*cornice)*
      (.089+.493*reflectivity)*ao*(.67+.33*grain);
    // View-dependent reflection of the brass information drum and opal
    // clock on the honed floor. Only projected rays entering the drum
    // silhouette contribute. Door mats and gallery floors stay matte.
    if(hall>.5&&ax<34.58&&reflectivity>.015){
       float projected=dot(P.xz,d.xz);
       float a=max(.015,dot(d.xz,d.xz));
       float hit=projected*projected-a*(dot(P.xz,P.xz)-4.49);
       float len=(-projected-sqrt(max(0.,hit)))/a;
       vec3 pos=P+len*d;
       float drum=smoothstep(-.17,.95,hit)*step(.0,len)*(1.-smoothstep(2.47,2.99,pos.y));
       float infill=smoothstep(1.17,1.51,pos.y);
       float stripe=cos(20.*atan(pos.x,pos.z+1.e-5));
       float band=1.-smoothstep(.038,.247,abs(pos.y-2.175));
       vec3 metal=mix(vec3(.487,.278,.132),vec3(.109,.079,.058),infill);
       metal+=vec3(.63,.394,.125)*(band+.4*smoothstep(.58,1.,stripe)*infill);
       vec2 lens=vec2(dot(P.xz,vec2(-d.z,d.x))*2.58/sqrt(a),P.y-d.y*projected/a-3.72);
       float clock=radial(lens*vec2(1.,2.22))*smoothstep(.017,2.,hit)*step(.0,len);
       outgoingLight=mix(outgoingLight,metal,.457*drum*reflectivity*ao);
       outgoingLight+=clock*vec3(.49,.366,.238)*ao*reflectivity;
    }
    if(hall>.5&&ax>34.57){
       float ref=1.-smoothstep(.14,.93,abs(ax-35.96));
       float nearBack=1.-smoothstep(.21,1.27,abs(ax-40.5));
       float gallery=radial(vec2(max(0.,8.45-az)*2.,max(0.,az-15.54)*2.));
       outgoingLight*=1.-(.241*ref+.329*nearBack)*gallery;
    }
    // Perimeter course and buff inset bands at the mezzanine stairs.
    float edgeLine=min(abs(az-14.92),abs(ax-25.71));
    float inlay=1.-smoothstep(.013,.023+fwidth(edgeLine),edgeLine);
    outgoingLight*=1.-.169*inlay*hall*(1.-smoothstep(0.,.76,fwidth(edgeLine)));
    float track=abs(length(P.xz)-2.83);
    outgoingLight*=1.-.41*(1.-smoothstep(.025,.046,track));
 `)
 const glowing=cache.glow ||= new T.MeshBasicMaterial({vertexColors:true})
 glowing.userData.noShadow=true
 const glass=cache.glass ||= new T.MeshBasicMaterial({color:0x96c9d7,transparent:true,opacity:.13,depthWrite:false,side:T.DoubleSide})
 const V=T.Vector3, M=T.Matrix4, A=new V(),B=new V(),C=new V(),up=new V(0,1,0),m4=new M(),q=new T.Quaternion(),e=new T.Euler()
 const cube=new T.BoxGeometry(),pane=new T.PlaneGeometry(),bead=new T.SphereGeometry(1,7,4),cylinders={}
 const paint=new T.Color(),circles={},cageRings={}
 // Preserve the same programs and maps while letting the renderer omit
 // the great room for oblique views through the 42nd Street arcade.
 const shared=cache.entryMaterials??=new Map(),hallMaterials=new Set()
 let entryWing=false
 // The same few finishes recur across thousands of transoms, balusters and
 // mouldings. k.add copies the attributes, so a prototype needs a new array
 // only the first time it takes on a given finish.
 function add(g,tint,mat,pose){
   if(!entryWing)hallMaterials.add(mat)
   else if(hallMaterials.has(mat)){
     if(!shared.has(mat)){
       const copy=mat.clone()
       copy.onBeforeCompile=mat.onBeforeCompile;copy.customProgramCacheKey=mat.customProgramCacheKey
       copy.userData.terminalLayer=1
       shared.set(mat,copy)
     }
     mat=shared.get(mat)
   }
   if(mat.vertexColors){
     const swatches=g.userData.finishes??=new Map()
     let attr=swatches.get(tint)
     if(!attr){
       const a=new Float32Array(g.attributes.position.count*3)
       if(tint?.isColor)paint.copy(tint);else paint.setHex(tint)
       for(let j=0;j<a.length;j+=3){a[j]=paint.r;a[j+1]=paint.g;a[j+2]=paint.b}
       swatches.set(tint,attr=new T.BufferAttribute(a,3))
     }
     g.setAttribute('color',attr)
   }
   k.add(g,mat,pose)
 }
 function pose(x,y,z,w,h,d,ry,rx,rz){
   if(!ry&&!rx&&!rz)return m4.makeScale(w,h,d).setPosition(x,y,z)
   return m4.compose(A.set(x,y,z),q.setFromEuler(e.set(rx,ry,rz,'YXZ')),C.set(w,h,d))
 }
 function box(x,y,z,w,h,d,c,m=stone,ry=0,rx=0,rz=0){
   add(cube,c,m,pose(x,y,z,w,h,d,ry,rx,rz))
 }
 // A profile fixed into masonry has no back face. The two blind ends
 // can also stay open where they disappear into the rail or soffit.
 // Use exactly the cube's finish, normals and winding on the exposed faces.
 const panels=[]
 function reveal(x,y,z,w,h,d,c,m=stone,sides=31,ry=0,rx=0,rz=0){
   let g=panels[sides]
   if(!g){
     g=panels[sides]=new T.BufferGeometry()
     const idx=[],vertices=[]
     // Three's box order is +/- X, +/- Y, +/- Z. Bit 16 faces the room.
     for(let side=0;side<5;side++)if(sides&(1<<side)){
       const a=vertices.length
       for(let j=0;j<4;j++)vertices.push(4*side+j)
       for(let j=0;j<6;j++)idx.push(a+cube.index.getX(side*6+j)-side*4)
     }
     for(const key of ['position','normal','uv']){
       const src=cube.attributes[key],out=[]
       for(const i of vertices)for(let j=0;j<src.itemSize;j++)out.push(src.array[i*src.itemSize+j])
       g.setAttribute(key,new T.Float32BufferAttribute(out,src.itemSize))
     }
     g.setIndex(idx)
   }
   add(g,c,m,pose(x,y,z,w,h,d,ry,rx,rz))
 }
 function dot(x,y,z,w,h,d,c,m=trim){
   add(bead,c,m,pose(x,y,z,w,h,d,0,0,0))
 }
 function cylinder(n){return cylinders[n] ||= new T.CylinderGeometry(1,1,1,n)}
 function rod(x,y,z,X,Y,Z,r,c,m=trim,n=7){
   const len=B.set(X-x,Y-y,Z-z).length()
   if(len<.0001)return
   add(cylinder(n),c,m,m4.compose(A.set((x+X)/2,(y+Y)/2,(z+Z)/2),q.setFromUnitVectors(up,B.normalize()),C.set(r,len,r)))
 }
 function face(x,y,z,w,h,m,ry=0,rx=0,c=0xffffff){
   add(pane,c,m,pose(x,y,z,w,h,1,ry,rx,0))
 }
 function mesh(p,idx,uv,tint,m=stone){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(p,3))
   if(uv.length)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   g.setIndex(idx);add(g,tint,m)
 }
 function arch(x,y,z,w,h,r,d,col,m=stone,n=24,top=0){
   const p=[],idx=[]
   for(let i=0;i<=n;i++){
     const a=i*pi/n,x1=x+w*cos(a),y1=y+h*sin(a)
     p.push(x1,y1,z,top?x1:x+(w+r)*cos(a),top||y+(h+r)*sin(a),z,x1,y1,z-d)
     if(i){
       const j=i*3
       idx.push(j-3,j-2,j,j,j-2,j+1)
       if(d)idx.push(j-3,j,j-1,j,j+2,j-1)
     }
   }
   mesh(p,idx,[],col,m)
 }
 function arcDisk(x,y,z,w,h,c,m,n=20){
   add(circles[n]??=new T.CircleGeometry(1,n),c,m,pose(x,y,z,w,h,1,0,0,0))
 }
 const ivory=new T.Color(2.8,2.12,1.32),lamp=new T.Color(5.8,3.16,1.24)
 function texture(id,w,h,draw,opts={}){
   if(cache[id])return cache[id]
   const t=k.tex(w,h,draw,true),m=new T.MeshBasicMaterial({map:t,...opts})
   m.userData.noShadow=true
   return cache[id]=m
 }
 // The celestial atlas is original linework. In the barrel it runs from
 // the water bearer and fish through the ram, bull, twins and crab.
 phase(function celestialAtlas(){
   if(cache.zodiac){atlas=cache.zodiac;return}
   // Keep partial murals private until the final stroke so leaving mid-build
   // cannot cache an incomplete sky. All draws use CPU-backed surfaces.
   let ctx
   const map=k.tex(2048,1280,c=>{ctx=c},true)
   const paint=drawCeiling(ctx,2048,1280)
   function section(){
     if(!paint.next().done){phase(section);return}
     atlas=new T.MeshBasicMaterial({map});atlas.userData.noShadow=true
     cache.zodiac=atlas
   }
   phase(section)
 })
 function* drawCeiling(c,w,h){
     const rng=k.rng(1944)
     const sky=c.createLinearGradient(0,0,0,h)
     for(const [p,v] of [[0,'#799692'],[.13,'#33706b'],[.38,'#1f5d55'],[.68,'#265f57'],[.89,'#37746c'],[1,'#719a99']])sky.addColorStop(p,v)
     c.fillStyle=sky;c.fillRect(0,0,w,h)
     for(let j=0;j<32;j++)for(let i=0;i<52;i++){
       c.fillStyle=rng()>.5?'rgba(122,182,159,.035)':'rgba(0,24,29,.035)'
       c.fillRect(i*40,j*40,40,40)
       c.strokeStyle='rgba(9,40,37,.115)';c.lineWidth=.91;c.strokeRect(i*40,j*40,40,40)
     }
     yield
     // Mottled plaster, made once on a small surface and scaled up.
     const dust=document.createElement('canvas');dust.width=256;dust.height=160
     const dc=dust.getContext('2d',{willReadFrequently:true}),pixels=dc.createImageData(256,160)
     for(let i=0;i<pixels.data.length;i+=4){
       pixels.data[i]=pixels.data[i+1]=pixels.data[i+2]=rng()>.5?229:21
       pixels.data[i+3]=rng()*13
     }
     dc.putImageData(pixels,0,0)
     yield
     c.drawImage(dust,0,0,w,h)
     yield
     c.lineCap='round';c.lineJoin='round'
     function stroke(path,weight=1.6,tint='rgba(225,184,104,.78)'){
       c.lineWidth=weight;c.strokeStyle=tint;c.stroke(new Path2D(path))
     }
     function star(x,y,r,hot=false){
       c.fillStyle=hot?'#fffece':'#e7d49e'
       c.beginPath();c.arc(x,y,r,0,tau);c.fill()
       if(hot){
         const g=c.createRadialGradient(x,y,r*.5,x,y,r*4)
         g.addColorStop(0,'#e5fcff99');g.addColorStop(1,'#e5fcff00')
         c.fillStyle=g;c.fillRect(x-r*4,y-r*4,r*8,r*8)
         c.beginPath();c.strokeStyle='#ffdfaf';c.lineWidth=.9
         c.moveTo(x-r*2.3,y);c.lineTo(x+r*2.3,y);c.moveTo(x,y-r*2.3);c.lineTo(x,y+r*2.3);c.stroke()
       }
     }
     for(let i=0;i<2530;i++){
       star(rng()*w,rng()*h,.34+1.08*rng())
       if((i&511)===511)yield
     }
     yield
     stroke('M-10 476 Q1050 247 2060 796 M-10 482 Q1050 253 2060 802 M-10 807 Q970 712 2060 456 M-10 812 Q970 717 2060 461',1.73)
     function glyph(x,y,s,r,draw,stars){
       c.save();c.translate(x,y);c.rotate(r);c.scale(s,s)
       draw();for(const [a,b] of stars)star(a,b,2.13/s,true)
       c.restore()
     }
     function hero(){
       stroke('M-23 -62 Q-31 -72 -26 -83 Q-29 -99 -11 -103 Q-4 -111 11 -104 Q25 -105 23 -87 L29 -76 L22 -74 Q22 -61 9 -62 L9 -51 Q30 -48 37 -36 Q42 -13 25 9 L24 32 Q37 54 24 62 L-21 56 Q-39 48 -23 27 L-24 4 Q-47 -22 -34 -43 L-10 -54 L-10 -67 Z M-24 -89 Q-13 -94 -6 -84 L-1 -93 L8 -90 Q19 -98 23 -88 M9 -80 L19 -82 M15 -69 L20 -69 M-23 -13 Q-7 -6 -2 -18 Q4 -5 26 -13 M-24 6 L-9 18 M22 6 L10 20 M-22 31 Q-1 18 24 30 M-24 38 Q4 53 27 35 L13 57 M-9 28 L-23 52')
       stroke('M-24 51 Q-40 71 -55 94 Q-68 104 -63 116 L-52 152 L-64 165 Q-64 170 -52 169 L-39 159 L-43 116 L-7 82 L1 59 M17 54 Q40 70 45 98 L36 146 L47 155 L48 164 L25 161 L20 117 Q17 102 23 96 L-4 69',1.8)
       stroke('M-9 59 Q-15 79 -46 98 M14 62 Q20 77 32 84 M26 109 L29 150 M-54 120 L-45 141',1.02)
     }
     glyph(151,442,.93,-.29,()=>{
       hero()
       stroke('M-33 -42 Q-64 -31 -64 1 L-85 34 L-77 43 L-45 14 L-29 -11 M32 -40 Q48 -36 57 -16 L74 16 L84 13 L63 -38 L42 -56 L40 -84 M63 -42 Q104 -79 100 -9 Q124 6 94 34 L79 34 Q58 40 50 11 Q51 -20 77 -19 L77 -27 Q33 -73 61 -80 Z M65 45 Q94 55 107 92 Q147 118 121 143 Q76 149 85 192 M78 45 Q112 67 114 85 Q162 105 131 160 Q97 177 100 207')
     },[[-13,-92],[-36,-35],[50,-24],[76,5],[105,86],[-44,100],[39,145]])
     function fish(){
       stroke('M-92 0 Q-42 -43 27 -13 L55 0 L90 -22 L80 -1 L92 20 L55 6 Q-12 39 -65 20 Z M-53 -16 Q-29 0 -53 21 M-18 -19 L-6 -33 L22 -14 M10 22 L-13 35 L-23 21 M-88 3 L-71 6 M-60 -2 a5 5 0 1 0 .1 0')
       for(let j=-2;j<=2;j++)stroke('M-40 '+(j*6)+' Q-13 '+(j*10)+' 53 3',1.12)
     }
     glyph(383,412,1.03,.17,fish,[[-60,-1],[47,6],[83,-8]])
     glyph(536,592,.93,-1.2,fish,[[-53,-1],[11,-13],[84,-9]])
     stroke('M474 439 Q598 407 651 489 Q577 468 569 517 M475 443 Q597 414 646 488 Q580 474 572 521',1.11)
     function animal(horn){
       stroke('M-98 -31 Q-61 -65 -18 -54 Q16 -63 54 -57 Q79 -82 99 -68 L122 -77 L115 -60 L126 -24 Q130 -8 111 -5 L81 -18 L68 13 L85 61 L113 77 L123 90 L81 84 L44 36 L22 12 Q-29 37 -64 22 L-89 47 L-107 89 L-133 89 L-113 61 L-107 33 L-99 6 Q-118 -5 -98 -31 Z M-98 -31 Q-135 -16 -137 11 L-140 29 Q-123 27 -128 0 Q-115 -14 -105 -5 M-67 18 L-64 51 L-91 91 L-65 84 L-43 49 L-37 22 M15 18 L24 51 L57 93 L76 89 L45 49 L47 38 M87 -44 Q96 -50 103 -41 M113 -17 L121 -20 M-65 -28 Q-83 -2 -68 16 M35 -48 Q28 -12 47 5 M83 -17 Q64 -18 63 -37')
       if(horn){
         stroke('M80 -63 Q7 -76 -14 -130 Q-9 -89 47 -68 Q30 -39 62 -14 M104 -68 Q144 -101 172 -125 Q167 -100 124 -54 L117 -45')
         for(let j=0;j<6;j++)stroke('M'+(29+j*4)+' -42 q-14 32 3 44',1)
       }else{
         stroke('M104 -59 C47 -128 19 -15 70 -35 C94 -45 59 -67 57 -41 C34 -56 71 -97 86 -47 M73 -37 C27 -17 38 -99 89 -72')
         for(let j=0;j<7;j++)stroke('M'+(j*17-84)+' -37 q-8 -14 9 -9 q5 -11 8 4',1.22)
       }
     }
     glyph(788,474,.89,.3,()=>animal(false),[[-87,-25],[-64,15],[57,-38],[124,-17],[-112,76],[73,64]])
     glyph(1101,513,1.29,.16,()=>animal(true),[[-78,-23],[-109,67],[43,7],[97,-47],[110,-13],[155,-112],[38,-52],[-16,-118]])
     glyph(1428,537,1.04,-.25,()=>{
       for(const s of sides){
         c.save();c.scale(s,1);c.translate(70,0);hero()
         stroke('M-33 -45 Q-67 -61 -80 -34 L-74 -23 L-40 -23 M34 -34 L52 2 L71 51 L84 58 L67 -5 L42 -42')
         c.restore()
       }
     },[[-70,-89],[70,-89],[19,-27],[4,4],[-117,156],[92,158],[156,51],[-131,31]])
     glyph(1811,674,1.12,-.19,()=>{
       stroke('M-57 -25 Q-26 -51 0 -43 Q32 -51 57 -25 L42 28 Q0 68 -42 28 Z M-34 -23 Q-13 11 4 33 Q26 17 34 -22 M-18 -24 L-16 -34 M18 -24 L16 -34')
       for(const s of sides){
         c.save();c.scale(s,1)
         stroke('M47 -23 L81 -54 Q60 -88 91 -114 L93 -79 L108 -102 Q121 -83 97 -50 L62 -8 Z')
         for(let j=0;j<4;j++){c.save();c.rotate(.23*j);stroke('M52 -7 L97 -17 L124 23 L98 -4 L56 8 Z');c.restore()}
         c.restore()
       }
     },[[0,6],[97,-85],[-87,-92],[47,22],[-55,43],[116,11]])
     glyph(447,880,1.14,.44,()=>{
       animal(false)
       for(const s of sides)for(let j=0;j<8;j++){
         c.save();c.scale(s,1);c.rotate(-j*.079)
         stroke('M15 -29 Q-21 -122 -113 -127 Q-97 -98 15 -29',1.29);c.restore()
       }
     },[[-87,-25],[26,-57],[-128,83],[85,-44],[-111,-144],[71,83]])
     glyph(1210,896,1.16,.21,()=>{
       hero()
       stroke('M30 -45 L67 -61 L83 -113 L98 -118 L84 -46 L39 -16 M95 -116 L77 -161 L82 -184 L113 -164 L108 -118 Z M-31 -44 L-56 -21 L-90 -19 L-92 0 L-56 2 L-23 -6 M-87 -35 Q-135 -63 -119 0 Q-127 31 -143 59 Q-102 30 -82 21 Z')
     },[[-27,-47],[38,-36],[-23,38],[0,32],[17,28],[41,155],[-55,165],[95,-121]])
     stroke('M765 798 L803 903 L866 814 Z M792 832 L805 867 L827 838 Z')
     for(const [x,y] of [[765,798],[803,903],[866,814],[802,822]])star(x,y,2.13,true)
     for(let j=0;j<18;j++)star(938+rng()*91,338+rng()*60,rng()+.85)
 }
 const height=20.75,rad=18.32,ry=17.35
 function ceiling(){
   const p=[],uv=[],idx=[]
   for(let i=0;i<=64;i++){
     const a=pi*(i/64-.5),Y=height+ry*cos(a),Z=-10+rad*sin(a)
     for(const s of sides){p.push(s*41.98,Y,Z);uv.push((s+1)/2,1-i/64)}
     const j=2*i
     if(i)idx.push(j-2,j-1,j,j,j-1,j+1)
   }
   mesh(p,idx,uv,0xffffff,atlas)
   for(const s of sides){
     // End-wall vault ribs with alternating carved rosettes.
     group(s*41.93,0,-10,-s*pi/2,()=>{
       for(const [r,d,col] of [[.19,3.61,pearl],[.31,3.43,buff],[.46,3.31,pale],[.96,3.04,sand],[1.19,2.71,pearl],[1.36,2.37,buff]])
         arch(0,height,d,rad-r,ry-r,.265,d,col,stone,42)
       for(let j=0;j<39;j++){
         const a=pi*(.5+j)/39
         group(0,0,0,0,()=>{
           const x=(rad-.75)*cos(a),y=height+(ry-.75)*sin(a)
           arcDisk(x,y,3.11,.236,.236,wood,trim,10)
           arcDisk(x,y,3.126,.161,.161,pearl,stone,10)
           dot(x,y,3.14,.089,.089,.088,brass)
           face(x,y,3.328,.615,.615,rosette)
         })
       }
     })
   }
 }
 // Single dynamic atlas allocator for brass labels, guide signs and boards.
 // Reused labels across ticket and gate banks share a single cell.
 const pins=cache.pins ||= {shelves:[],y:2,cells:new Map()}
 const labels=texture('signage',2048,1024,c=>{pins.c=c})
 function plaque(id,x,y,z,w,h,W,H,draw,angle=0,tilt=0){
   let g=pins.cells.get(id)
   if(!g){
     // First fit by label height, so the board, poster and track signs do
     // not waste the other half of a row when phases are resumed.
     let shelf=pins.shelves.find(s=>s.h===H&&s.x+W<=2046)
     if(!shelf){
       if(pins.y+H>1022)throw Error('GCT sign atlas full at '+id)
       shelf={x:2,y:pins.y,h:H}
       pins.y+=H+4;pins.shelves.push(shelf)
     }
     const u=shelf.x,v=shelf.y,c=pins.c
     c.save();c.translate(u,v);c.beginPath();c.rect(-2,-2,W+4,H+4);c.clip()
     c.fillStyle='#231e1a';c.fillRect(-2,-2,W+4,H+4)
     draw(c,W,H);c.restore()
     shelf.x+=W+4
     g=new T.PlaneGeometry()
     for(let j=0;j<4;j++){
       const t=g.attributes.uv
       t.setXY(j,(u+t.getX(j)*W)/2048,1-(v+(1-t.getY(j))*H)/1024)
     }
     pins.cells.set(id,g)
     labels.map.needsUpdate=true
   }
   k.add(g,labels,pose(x,y,z,w,h,1,angle,tilt,0))
 }
 function label(msg,x,y,z,w,h,style='bronze'){
   const W=msg.length<4?60:msg.length<12?224:384,H=48
   plaque(msg+style,x,y,z,w,h,W,H,(c,W,H)=>{
     const dark=style==='bronze',office=style==='ticket',lit=style==='lit'
     c.fillStyle=dark?'#261f17':office?'#c9a877':lit?'#161d1e':'#fff1cd'
     c.fillRect(-2,-2,W+4,H+4)
     c.fillStyle=dark?'#ffd694':office?'#482811':lit?'#fff8da':'#37291b'
     c.textAlign='center';c.textBaseline='middle'
     c.font=style==='lit'?'bold 31px Arial':'bold 32px Georgia'
     c.fillText(msg,W/2,H/2+2,W-9)
     if(dark){c.strokeStyle='#cfac68';c.lineWidth=1.7;c.strokeRect(2,2,W-4,H-4)}
   })
 }
 phase(function daylight(){
   windows=texture('upperglass',256,512,(c,w,h)=>{
     // The glazed end walls contain internal catwalks. The painted grid is
     // the rear skin. The front iron fins and transoms are separate meshes.
     const rng=k.rng(617)
     const g=c.createLinearGradient(0,0,0,h)
     ;['#b7c8d2','#eee6d2','#c9d8df','#a9c3cc','#738b99','#667d86'].forEach((s,j)=>g.addColorStop(j*.2,s))
     c.fillStyle=g;c.fillRect(0,0,w,h)
     for(let i=0;i<15;i++)for(let j=0;j<20;j++){
       const x=i*w/15,y=j*h/20
       c.fillStyle='rgba(45,45,37,'+(.21*rng())+')';c.fillRect(x,y,17.1,25.6)
       c.fillStyle='#463f38';c.fillRect(x,y,1.71,25.6);c.fillRect(x,y,17.1,1.31)
       c.fillStyle='#d0bea6';c.fillRect(x+1.72,y,.882,25.6)
     }
     for(let i=0;i<5;i++){
       c.fillStyle='#564e3f';c.fillRect(i*51.2,0,3.1,h)
       c.fillStyle='#b7a582';c.fillRect(i*51.2+2,0,.817,h)
     }
     for(let j=1;j<=4;j++){
       const y=h-j*98.8
       c.fillStyle='rgba(45,43,40,.41)';c.fillRect(0,y-22.1,w,22)
       c.fillStyle='#353538';c.fillRect(0,y-23,w,1.84)
       for(let i=0;i<30;i++)c.fillRect(i*8.54,y-22,1.06,22)
       c.fillStyle='#413d38';c.fillRect(0,y-4.2,w,7.92)
       c.fillStyle='#a99a78';c.fillRect(0,y-2.2,w,1.13)
     }
   })
   windows.color.setRGB(2.51,2.74,3.04)
   if(!windows.userData.daylight){
     // A shallow screen of urban silhouettes lies a few metres behind the
     // glass in the player's reflected view. Lunettes stay open to sky.
     windows.userData.daylight=true
     windows.customProgramCacheKey=()=> 'gct-endwall-1'
     windows.onBeforeCompile=q=>{
       q.uniforms.gctFrame={value:transform}
       const p='varying vec3 aperture;uniform mat4 gctFrame;\n'
       q.vertexShader=p+q.vertexShader.replace('#include <begin_vertex>',`
         #include <begin_vertex>
         aperture=(gctFrame*modelMatrix*vec4(position,1.)).xyz;
       `)
       q.fragmentShader=p+q.fragmentShader.replace('#include <opaque_fragment>',`
         vec3 eye=(gctFrame*vec4(cameraPosition,1.)).xyz;
         vec3 d=normalize(aperture-eye);
         if(abs(aperture.x)>40.3){
           vec2 a=aperture.zy+d.zy*4.91/(.41+abs(d.x));
           float bay=floor(a.x*.154);
           float h=12.34+8.34*fract((bay+6.)*.618);
           float mask=(1.-smoothstep(h-.513,h+.816,a.y))*.594;
           vec2 frame=abs(fract(a*vec2(.617,.323))-.5);
           float rib=smoothstep(.228,.364,frame.x)+smoothstep(.312,.422,frame.y);
           vec3 tint=mix(vec3(1.),vec3(.665,.719,.764)-.133*rib,mask);
           float shaft=1.-smoothstep(.11,1.13,abs(vMapUv.x-.5)*2.);
           outgoingLight*=tint*(.794+.247*shaft)*(.798+.202*smoothstep(9.,20.,aperture.y));
         }else outgoingLight*=vec3(.94,.98,1.18);
         #include <opaque_fragment>
       `)
     }
   }
 })
 phase(function bronze(){
   rosette=texture('relief',128,128,c=>{
     c.translate(64,64)
     for(const [r,color] of [[61,'#685441'],[58,'#e7c48f'],[54,'#825738'],[50,'#443628'],[44,'#9a8265']]){
       c.beginPath();c.arc(0,0,r,0,tau);c.fillStyle=color;c.fill()
     }
     for(let j=0;j<16;j++){
       c.rotate(pi/8)
       c.fillStyle='#dfc397';c.beginPath();c.ellipse(0,31,6,18,.11,0,tau);c.fill()
       c.fillStyle='#7a5537';c.beginPath();c.ellipse(-2,28,3,14,.11,0,tau);c.fill()
     }
     c.beginPath();c.arc(0,0,13,0,tau);c.fillStyle='#ebc481';c.fill()
   },{alphaTest:.42})
   bronzeWindows=texture('bronzeWindows',256,256,(c,w,h)=>{
     const rng=k.rng(151)
     for(let i=0;i<8;i++)for(let j=0;j<7;j++){
       const t=72+rng()*24+13*Math.cos(j*.73)
       c.fillStyle='rgb('+t+','+(t*.83)+','+(t*.66)+')';c.fillRect(i*32,j*37,32,37)
       c.fillStyle='#43362c';c.fillRect(i*32,j*37,2,37);c.fillRect(i*32,j*37,32,2)
       c.fillStyle='#dab997';c.fillRect(i*32+2,j*37,1,37);c.fillRect(i*32,j*37+2,32,1)
     }
     const g=c.createLinearGradient(0,0,0,h)
     ;['#261c1399','#96735433','#7498bc67','#36394966','#251811ab'].forEach((s,j)=>g.addColorStop(j/4,s))
     c.fillStyle=g;c.fillRect(0,0,w,h)
     for(let j=0;j<2;j++)for(let i=0;i<4;i++){
       const x=29+67*i,y=44+112*j
       const glow=c.createRadialGradient(x,y,1,x,y,35)
       glow.addColorStop(0,'#ffe9b7');glow.addColorStop(.14,'#faa64861');glow.addColorStop(1,'#ffc48500')
       c.fillStyle=glow;c.fillRect(x-35,y-35,70,70)
       c.fillStyle='#f7d38d';c.fillRect(x-4,y-1,8,2.4)
     }
     // Bronze mesh, set back from the gallery piers.
     for(let j=0;j<4;j++){
       const y=44+j*56
       c.fillStyle='#3f3029';c.fillRect(0,y,w,4.2)
       c.fillStyle='#d1a366';c.fillRect(0,y,w,1.52)
       for(let i=0;i<32;i++){
         c.fillStyle='#3c2d21';c.fillRect(i*8,y-8,1,8)
         c.fillStyle='#b5895c';c.fillRect(i*8,y-9,8,.76)
       }
     }
     for(let i=0;i<22;i++){
       c.fillStyle='rgba(225,217,174,'+rng()*.13+')'
       c.fillRect(24*i%256,13,1.3,h)
     }
   })
 })
 phase(function vestibules(){
   portals=texture('lit-walks',512,224,(c,w,h)=>{
     const rng=k.rng(955)
     const g=c.createLinearGradient(0,0,0,h)
     ;['#231d18','#876948','#cb9e67','#f9dfa1','#71604d','#564735'].forEach((col,j)=>g.addColorStop(j/5,col))
     c.fillStyle=g;c.fillRect(0,0,w,h)
     for(let j=0;j<7;j++){
       const X=38+j*73
       c.fillStyle='#614c3c';c.fillRect(X,32,8,134)
       for(let h=0;h<4;h++){
         c.fillStyle='#2b2521';c.fillRect(X+8+15*h,85,14,12)
         c.fillStyle='#fdc385';c.fillRect(X+10+15*h,90,10,2)
       }
       c.fillStyle='#443127';c.fillRect(X+5,67,68,8)
       c.fillStyle='#fff1d2';c.fillRect(X+11,77,53,4)
       c.fillStyle='#bb9774';c.fillRect(X,164,9,48)
     }
     for(let i=0;i<18;i++){
       const x=rng()*w,y=127+rng()*15,s=.74+rng()*.32
       c.fillStyle=rng()>.3?'#3d322b':'#574737'
       c.beginPath();c.arc(x,y,s*3.6,0,tau);c.fill()
       c.beginPath();c.ellipse(x,y+14*s,s*6,s*11,0,0,tau);c.fill()
       c.fillRect(x-4*s,y+20*s,s*4,s*21);c.fillRect(x+3*s,y+20*s,s*3,s*21)
     }
     for(let i=0;i<8;i++){
       c.fillStyle='rgba(12,24,31,.39)';c.fillRect(i*64,0,64,224)
       c.fillStyle='#312920';c.fillRect(i*64,0,4,224)
       c.fillStyle='rgba(177,217,248,.14)';c.fillRect(i*64+8,42,21,146)
     }
     for(const y of [42,144,209]){c.fillStyle='#402916';c.fillRect(0,y,w,4)}
   })
 })
 function grating(x,y,z,w,h){
   face(x,y,z,w,h,bronzeWindows)
   for(let i=-4;i<=4;i++)box(x+i*w/8,y,z+.071,.089,h,.12,metal,trim)
   for(const s of sides)box(x,y+s*h/2,z+.078,w+.2,.21,.17,brass,trim)
 }
 const turned=new T.LatheGeometry([[.113,.225],[.059,.367],[.097,.511],[.087,.627],[.051,.779],[.055,.848],[.114,.862],[.111,.951]].map(([r,y])=>new T.Vector2(r,y)),5)
 function balusters(x,y,z,w){
   box(x,y+.14,z,w,.28,.37,buff)
   box(x,y+1.06,z,w,.16,.44,pearl)
   box(x,y+.95,z,w,.091,.38,sand)
   const n=Math.round(w/.35)
   for(let j=0;j<=n;j++){
     const X=x+w*(j/n-.5)
     if(j%7===0||j===n)box(X,y+.59,z,.321,.71,.278,buff)
     else add(turned,pearl,stone,pose(X,y,z,1,1,1,0,0,0))
   }
 }
 function chandelier(x,y,z,h,r=1){
   // Cage of gilt ribs with clustered warm lamps.
   rod(x,y,z,x,h,z,.042*r,metal)
   for(const [v,s] of [[.92,.17],[.5,.48],[-.15,.59],[-.72,.39],[-1,.17]]){
     const ring=cageRings[s]??=new T.TorusGeometry(s,.037,4,14)
     add(ring,brass,trim,pose(x,y+r*v,z,r,r,r,0,pi/2,0))
   }
   rod(x,y-r,z,x,y+r,z,.103*r,metal)
   for(let j=0;j<8;j++){
     const a=j*pi/4,C=cos(a)*r,S=sin(a)*r
     for(const [yy,R] of [[-.71,.39],[-.14,.58],[.46,.46]]){
       const X=x+R*C,Z=z+R*S
       box(X,y+(yy+.14)*r,Z,.102*r,.221*r,.102*r,lamp,glowing,a)
     }
     rod(x+.39*C,y-.72*r,z+.39*S,x+.58*C,y-.14*r,z+.58*S,.025*r,brass,trim,4)
     rod(x+.58*C,y-.14*r,z+.58*S,x+.46*C,y+.49*r,z+.46*S,.025*r,brass,trim,4)
     rod(x+.46*C,y+.49*r,z+.46*S,x+.09*C,y+1.03*r,z+.09*S,.023*r,brass,trim,4)
   }
   dot(x,y-1.1*r,z,.13*r,.19*r,.13*r,ivory,glowing)
   dot(x,y-.36*r,z,.22*r,.46*r,.22*r,ivory,glowing)
   for(let j=0;j<8;j++){
     const a=j*pi/4,dx=cos(a)*r,dz=sin(a)*r
     dot(x+.576*dx,y-.165*r,z+.576*dz,.071*r,.093*r,.071*r,brass)
     dot(x+.393*dx,y-.817*r,z+.393*dz,.058*r,.159*r,.058*r,ivory,glowing)
   }
 }
 function cornice(w,y,z){
   for(const [v,d,c] of [[-.19,.095,buff],[.03,.29,sand],[.26,.41,pearl],[.46,.58,buff],[.69,.29,wood],[1.16,.56,pale],[1.43,.74,sand]]){
     box(0,y+v,z+d/2,w,.25,d,c)
   }
   box(0,y+.86,z+.29,w,.18,.09,ivory,glowing)
   const n=Math.round(w/.68)
   for(let j=0;j<n;j++){
     const X=w*((j+.5)/n-.5)
     // Stone capitals disappear into the course above, bulbs into the strip.
     reveal(X,y+.86,z+.449,.23,.5,.232,sand,stone,27)
     reveal(X+.23,y+.82,z+.402,.11,.15,.146,lamp,glowing)
     reveal(X-.23,y+.82,z+.402,.11,.15,.146,lamp,glowing)
   }
 }
 // Compact secondary sign and display sheet. Fixed ink colours keep
 // recessed wayfinding legible without lighting the whole wall.
 const legend=cache.legend||={cells:new Map()}
 const guide=texture('galleryGuides',1024,512,c=>{legend.c=c})
 function tablet(msg,x,y,z,w,h,style='engraved',ry=0,rx=0){
   const id=msg+'|'+style
   let g=legend.cells.get(id)
   if(!g){
     const i=legend.cells.size,c=legend.c,u=(i%2)*512,v=Math.floor(i/2)*48
     if(i>=20)throw Error('Terminal guide sheet full')
     c.save();c.translate(u,v);c.beginPath();c.rect(0,0,512,48);c.clip()
     const engrave=style==='engraved',light=style==='light',apple=style==='apple'
     const paper=style==='news',lcd=style==='lcd'
     c.fillStyle=engrave?'#bba386':light?'#162028':apple?'#251e1b':paper?'#eee2c7':'#27221d'
     c.fillRect(0,0,512,48)
     if(lcd){
       const g=c.createLinearGradient(0,0,405,63)
       g.addColorStop(0,'#223767');g.addColorStop(.52,'#a17390');g.addColorStop(.83,'#f9c4a9');g.addColorStop(1,'#82a2bc')
       c.fillStyle=g;c.fillRect(0,0,512,48)
       for(let j=0;j<4;j++){
         c.fillStyle=['#92b7b6','#dc8f84','#67527f','#1c3157'][j]
         c.beginPath();c.moveTo(0,49);c.bezierCurveTo(234,-31+j*18,284,51-j*6,512,22+j*3)
         c.lineTo(512,49);c.closePath();c.fill()
       }
     }else{
       c.textAlign='center';c.textBaseline='middle'
       c.font=apple?'34px Arial':light?'bold 29px Arial':'bold 31px Georgia'
       c.fillStyle=engrave?'#382b1f':apple?'#fffff7':paper?'#37434b':light?'#fcf3dc':'#f4cf98'
       c.save();c.translate(256,25);c.scale(Math.min(1.84,454/Math.max(1,c.measureText(msg).width)),1);c.fillText(msg,0,0);c.restore()
       if(!apple&&!engrave&&!light){
         c.strokeStyle=paper?'#544c39':'#ab7d43';c.lineWidth=1.48;c.strokeRect(7,4,498,40)
       }
     }
     c.restore()
     g=new T.PlaneGeometry()
     const a=g.attributes.uv
     for(let j=0;j<4;j++)a.setXY(j,(u+2+a.getX(j)*508)/1024,1-(v+2+(1-a.getY(j))*44)/512)
     legend.cells.set(id,g);guide.map.needsUpdate=true
   }
   k.add(g,guide,pose(x,y,z,w,h,1,ry,rx,0))
 }
 function balcony(s){
   const y=F+lift,lightwood=0xdba269,chrome=0xbba88f,navy=0x152741
   const east=s>0
   for(const side of sides){
     const x=12.69*side
     const north=s*side<0
     const info=east?(north?'TRACKS  21  TO  11':'42ND STREET'):(north?'TRACKS  38  TO  42':'TICKET MACHINES')
     // Letters above the lower entrances are recessed into stone.
     tablet(info,x,3.49,7.878,4.368,.304)
     box(x,3.055,7.805,3.246,.351,.105,black)
     tablet(east?'LEXINGTON AVENUE':'VANDERBILT AVENUE',x,3.055,7.867,3.156,.303,'light')
     for(let t of sides){
       box(x+t*4.121,3.616,7.7,.163,.229,.556,wood)
       box(x+t*4.121,3.492,7.922,.142,.047,.112,lamp,glowing)
     }
   }
   box(0,2.882,14.266,3.918,.41,.132,black)
   tablet('DINING CONCOURSE',0,2.882,14.337,3.708,.356,'light')
   for(let j of sides){
     box(2.35*j,3.497,14.201,.307,.349,.293,metal,trim)
     dot(2.35*j,3.824,14.201,.145,.183,.145,ivory,glowing)
   }
   if(east){
     box(0,6.103,.49,3.86,.792,.102,black)
     tablet('Apple',0,6.116,.557,3.786,.698,'apple')
   }else{
     box(-11.83,6.382,.497,5.74,.583,.139,navy)
     tablet('CIPRIANI  DOLCI',-11.83,6.383,.576,5.676,.501,'lacquer')
     box(-11.774,y+.036,5.995,9.27,.043,1.928,navy)
     for(let j of sides)box(-11.774,y+.063,5.995+.882*j,9.27,.02,.052,0x874131)
     tablet('VANDERBILT AVENUE',0,7.7,.436,5.469,.377)
     tablet('THE CAMPBELL',11.78,7.705,.436,5.77,.338)
   }
   for(const [end,x,z,w,d,role] of gallery)if(end===s)group(x,y,z,0,()=>phase(function fixture(){
      if(east){
        box(0,.887,0,w,.073,d,lightwood)
        box(0,.844,0,w-.14,.066,d-.112,wood)
        for(let j of sides)box(j*(w*.5-.107),.452,0,.079,.842,d-.032,lightwood)
        box(0,.594,0,w-.24,.086,.073,wood)
        const n=w>4?8:4
        for(let i=0;i<n;i++){
          const a=(i+.5)*w/n-w*.5
          const laptop=role==='mac'&&(i%3!==2)
          group(a,0,0,z>4?pi:0,()=>{
            if(laptop){
              box(0,.945,.084,.37,.027,.254,chrome,trim)
              box(0,.964,.061,.333,.009,.111,black)
              box(0,1.049,-.068,.373,.229,.017,black,stone,0,-.258)
              tablet('Mac',0,1.053,-.057,.343,.19,'lcd',0,-.258)
            }else{
              box(0,.948,.04,.139,.045,.15,pale)
              box(0,1.031,.017,.086,.171,.019,black,stone,0,-.43)
              tablet('Mac',0,1.038,.034,.078,.151,'lcd',0,-.43)
            }
            if(!k.eco)box(.204,.937,.141,.095,.018,.149,pale)
          })
        }
      }else if(role==='pasticceria'){
        box(0,.529,0,w,.987,d,wood)
        box(0,1.019,0,w+.121,.085,d+.094,chrome,trim)
        box(0,1.586,0,w,.072,d,navy)
        box(0,1.529,0,w-.114,.034,d-.098,ivory,glowing)
        box(0,1.287,0,w,.032,d-.131,brass,trim)
        face(0,1.29,d*.5,.99*w,.502,glass)
        for(let j=-3;j<=3;j++){
          const a=j*1.04
          box(a,.492,.63,.938,.618,.065,navy)
          box(a+.52,1.311,.58,.026,.562,.029,brass,trim)
          for(let i=0;i<2;i++){
            box(a,1.089+i*.238,.23,.748,.038,.415,pale)
            for(let m of sides)box(a+.174*m,1.18+i*.238,.21,.253,.134,.246,i?0xc8a374:0x5f3221)
          }
        }
        tablet('PASTICCERIA',0,.556,.692,2.265,.354,'lacquer')
      }else if(role==='table'){
        box(0,.83,0,.856,.08,.871,pale)
        box(0,.439,0,.137,.783,.133,brass,trim)
        box(0,.106,0,.516,.099,.474,wood)
        for(let j of sides){
          const X=.635*j
          box(X,.576,0,.4,.104,.465,navy)
          box(X+.2*j,.795,0,.054,.419,.472,navy)
          for(let i of sides)box(X,.307,i*.19,.369,.487,.034,wood)
          box(.266*j,.883,0,.211,.021,.224,pearl)
          box(.277*j,.915,.21,.088,.108,.09,ivory,glowing)
        }
        box(0,.975,0,.106,.236,.116,brass,trim)
        box(0,1.101,0,.173,.129,.166,ivory,glowing)
      }else{
        for(let i=-2;i<=2;i++){
          const a=1.146*i
          box(a,.995,0,.988,1.963,.848,0x43505a)
          box(a,1.425,.452,.82,.491,.073,black)
          tablet('TICKETS',a,1.428,.493,.692,.374,'light')
          box(a,1.058,.467,.682,.209,.146,chrome,trim)
          box(a,.789,.425,.592,.101,.103,black)
          box(a,1.961,.343,.954,.067,.043,ivory,glowing)
        }
      }
   }))
 }
 // Neighboring platforms stay behind closed bronze leaves.
 // Give each opening a real soffit, floor, reveals and a second set of
 // doors for lateral parallax along the station's busiest paths.
 function passageBay(x,w,h,z,l,n){
   const mid=z-l/2
   box(x,F-.057,mid,w,.11,l,0x937257)
   box(x,h+.063,mid,w,.13,l,0x443a30)
   for(const s of sides){
     box(x+s*(w/2+.058),h/2,mid,.131,h,l,0x91775b)
     box(x+s*(w/2-.013),.286,mid,.051,.47,l,0x44372d)
     const Z=z-l*(s<0?.32:.755)
     box(x,h-.036,Z,w,.087,.22,dusk)
     box(x,h-.085,Z,w*.762,.037,.132,lamp,glowing)
     box(x+w*.242*s,1.129,z+.042,.048,.495,.061,brass,trim)
     box(x+w*.242*s,.194,z+.027,w*.48,.233,.065,metal,trim)
   }
   face(x,h/2,z-l,w,h,portals,0,0,n%3===0?0x948375:0xffe8d6)
   box(x,h-.438,z-l*.65,w,.321,.062,black)
   tablet(n>0?'TO TRAINS':'FOOD & DRINK',x,h-.438,z-l*.65+.041,2.246,.23,'light')
 }
 function endWall(){
   // 275-foot axis. The three tall windows terminate the main room.
   box(0,10.57,-.29,36.78,21.14,.56,sand)
   arcDisk(0,height,-.014,18.39,17.51,pearl,stone,64)
   for(const x of [-11.78,0,11.78]){
     const r=3.85,y=22.57
     const p=[],idx=[],uv=[]
     for(let j=0;j<=32;j++){
       const a=j*pi/32,X=x+cos(a)*r,Y=y+sin(a)*r
       p.push(X,8.13,.055,X,Y,.055);uv.push(.5+.5*cos(a),0,.5+.5*cos(a),(Y-8.13)/18.29)
       const i=j*2
       if(i)idx.push(i-2,i-1,i,i,i-1,i+1)
     }
     mesh(p,idx,uv,0xffffff,windows)
     arch(x,y,.29,r,r,.51,.26,pale)
     arch(x,y,.372,r+.48,r+.48,.126,.33,sand)
     box(x,y+r+.341,.41,.52,.671,.361,buff)
     face(x,y+r+.37,.605,.479,.479,rosette)
     arch(x,y,.32,r-.1,r-.1,.142,.084,metal,trim)
     for(let i=-5;i<=5;i++){
       const X=x+i*r/5,Y=y+r*sqrt(1-(i/5)**2)
       box(X,(8.15+Y)/2,.216,.117,Y-8.15,.23,dusk,trim)
     }
     for(let i=0;i<=4;i++){
       const Y=8.15+i*3.54
       box(x,Y,.2,7.78,.18,.26,black)
       box(x,Y+.14,.29,7.78,.082,.18,metal,trim)
       box(x,Y+.39,.123,7.76,.38,.08,0x594d40)
     }
     box(x,7.99,.24,8.53,.28,.49,pearl)
     for(const s of sides)box(x+s*(r+.26),15.32,.19,.48,14.75,.39,pearl)
     face(x,5.88,.082,6.97,3.48,portals)
     for(let j=-2;j<=2;j++)box(x+1.37*j,5.78,.21,.112,3.88,.21,metal,trim)
     arch(x,6.38,.51,3.51,.87,0,.46,sand,stone,16,7.87)
     arch(x,6.38,.53,3.51,.87,.142,.39,pale)
     for(let j=0;j<7;j++){
       box(x-2.72+j*.91,7.53,.39,.171,.166,.14,brass,trim)
     }
   }
   for(const s of sides){
     for(const x of [5.89*s,16.81*s]){
       box(x,12.14,.22,2.22,16.7,.39,sand)
       box(x,20.57,.33,2.73,.51,.64,pearl)
       box(x,21.06,.29,2.56,.36,.53,buff)
       box(x,21.53,.39,2.91,.63,.79,pale)
       for(let i=-2;i<=2;i++)box(x+i*.46,20.96,.66,.224,.48,.17,ivory,glowing)
     }
   }
   // Parapet and split stair flights down to the concourse.
   box(0,F+lift/2,3.67,36.55,lift,7.37,pearl)
   box(0,F+lift-.034,3.67,36.55,.067,7.37,sand,floorMat)
   for(const s of sides){
     balusters(s*12.8,F+lift,7.12,10.67)
     for(const X of [3.39*s,7.18*s]){
       box(X,F+(lift+1)/2,7.24,.52,lift+1,.61,sand)
       box(X,F+lift+.96,7.24,.59,.19,.67,pale)
       for(let j=0;j<22;j++){
         const t=(j+.5)/22,Y=F+lift*(1-t)+.39,Z=7.31+run*t
         box(X,Y,Z,.34,.82,.319,sand)
       }
       rod(X,F+lift+.97,7.32,X,F+.97,13.69,.056,brass)
       box(X,F+lift/2+.79,10.52,.43,.127,7.42,pearl,stone,0,Math.atan(lift/run))
     }
     for(let j=0;j<22;j++){
       const h=lift*(1-j/22),Z=7.33+(j+.5)*run/22
       box(s*5.28,F+h/2,Z,3.57,h,.304,j%2?pearl:0xe9ceb2)
       box(s*5.28,F+h-.019,Z+.11,3.55,.038,.061,metal,trim)
     }
   }
   box(0,F+lift-.279,10.4,6.69,.558,6.67,buff)
   for(const s of sides)box(s*3.046,1.645,10.4,.597,3.264,6.67,buff)
   box(0,F+lift+.048,10.4,6.79,.102,6.78,pearl)
   box(0,F+lift+.121,10.4,6.1,.07,6.07,buff)
   for(const t of sides){
     box(t*3.314,F+lift-.119,10.54,.267,.281,6.34,pale)
     box(t*3.013,1.319,13.941,.431,2.638,.424,pearl)
   }
   balusters(0,F+lift,7.2,6.45)
   passageBay(0,5.532,3.106,13.871,6.164,0)
   box(0,2.61,13.941,5.609,.107,.096,brass,trim)
   arch(0,2.45,14.19,2.83,.88,0,.42,pearl,stone,18,F+lift)
   arch(0,2.45,14.23,2.84,.88,.218,.31,pale)
   for(const s of sides)box(s*3.09,1.21,13.91,.56,2.49,.55,pearl)
   for(const j of [-2,-1,0,1,2]){
     box(j*1.037,1.441,13.946,.093,2.738,.117,metal,trim)
     box(j*1.037,1.014,13.962,1.044,.077,.131,brass,trim)
   }
   for(const s of sides){
     face(s*12.73,1.55,7.409,8.81,3.11,portals)
     for(let j=-4;j<=4;j++)box(s*12.73+j*.961,1.511,7.501,.069,3.06,.084,metal,trim)
     box(s*12.73,1.022,7.52,8.82,.069,.077,brass,trim)
     arch(s*12.73,2.47,7.73,4.47,.84,0,.38,sand,stone,20,F+lift)
     arch(s*12.73,2.47,7.78,4.48,.84,.136,.36,pale)
     for(const t of sides)box(s*12.73+4.63*t,1.45,7.52,.41,2.91,.54,buff)
   }
 }
 // The same illustrative morning board feeds the signs over both ticket
 // banks, the gate monitors and the screens under the opal clock. Keep
 // the playable 29/30 pair consistent with districts/centralTracks.js.
 const stops=[
   ['Harlem–125 St','Morris Heights','University Heights'],
   ['Harlem–125 St','Tarrytown','Croton-Harmon'],
   ['Harlem–125 St','White Plains','North White Plains'],
   ['Harlem–125 St','Melrose','Tremont'],
   ['Harlem–125 St','Fordham','Mount Vernon East'],
   ['Harlem–125 St','Stamford','Glenbrook'],
   ['Harlem–125 St','Stamford','Greens Farms']
 ]
 const departureData=[
   ['Hudson Line','#198256',['Croton-Harmon','Poughkeepsie','Croton-Harmon','Croton-Harmon','Poughkeepsie','Croton-Harmon'],[0,1,0,0,1,0]],
   ['Harlem Line','#216ec2',['Southeast','Wassaic','North White Plains','Crestwood','Southeast','Mount Kisco'],[2,2,3,3,2,2]],
   ['New Haven Line','#b53430',['New Haven','Stamford','New Canaan','New Haven','Stamford','New Haven'],[6,4,5,6,4,6]]
 ]
 function service(line,row){
   const [name,color,dest,pattern]=departureData[line]
   const number=23+line+3*row
   return {name,color,time:'10:'+(11+2*(number-23)),town:dest[row],
     track:number>36?'—':String(number),boarding:number<=25||number===29||number===30,calls:stops[pattern[row]]}
 }
 function schedule(x,z,n){
   const [line,ink]=departureData[n]
   plaque('timetable'+n,x,4.277,z,6.59,1.892,576,176,(c,W,H)=>{
     // TIME / TRK / DESTINATION / REMARKS, as in the terminal's transit
     // photograph and the MTA 20-Year Needs Assessment, page 114.
     c.fillStyle='#090e14';c.fillRect(-1,-1,W+2,H+2)
     c.fillStyle='#0e396d';c.fillRect(0,0,W,23)
     c.fillStyle=ink;c.fillRect(0,0,12,23)
     c.fillStyle='#fafaff';c.font='bold 18px Arial'
     c.fillText(line.toUpperCase()+' DEPARTURES',20,18)
     c.font='bold 12px Arial';c.fillStyle='#b8d5ec'
     for(const [s,x] of [['TIME',10],['TRK',88],['DESTINATION',144],['REMARKS',359]])c.fillText(s,x,38)
     c.fillStyle='#33404e'
     for(const x of [74,130,349])c.fillRect(x,23,1,153)
     for(let j=0;j<6;j++){
       const y=56+j*21,r=service(n,j)
       if(!(j%2)){c.fillStyle='#1b2736';c.fillRect(0,y-14,W,19)}
       c.font='bold 16px monospace';c.fillStyle='#f7f7f2'
       c.fillText(r.time,10,y)
       c.fillStyle=r.track==='—'?'#8aa6ae':'#ffdc8c'
       c.fillText(r.track,90,y)
       c.font='bold 16px Arial';c.fillStyle='#f0f5f5'
       c.fillText(r.town.toUpperCase(),144,y,198)
       c.font='bold 14px Arial'
       const train=r.boarding
       c.fillStyle=train?'#92dc93':'#cfdae2'
       c.fillText(train?'NOW BOARDING':r.track==='—'?'TRACK TO COME':'VIA  '+r.calls[1].toUpperCase(),359,y,207)
     }
   })
 }
 // Small sign faces share the existing lettering sheet with the gate
 // numbers. All the reveals, cash trays and lamps sit in real depth.
 function ticketFascia(x){
   plaque('ticketFascia',x,2.956,1.996,6.801,.421,648,64,(c,W,H)=>{
     const g=c.createLinearGradient(0,0,0,H)
     g.addColorStop(0,'#786047');g.addColorStop(.15,'#c3a581')
     g.addColorStop(.8,'#d9c09c');g.addColorStop(1,'#e4cba6')
     c.fillStyle=g;c.fillRect(-2,-2,W+4,H+4)
     const rng=k.rng(1893)
     for(let j=0;j<600;j++){
       c.fillStyle=j%2?'#4b351426':'#ffffec36'
       c.fillRect(rng()*W,rng()*H,1+rng(),1)
     }
     c.textAlign='center';c.font='bold 43px Georgia'
     for(const [dy,ink] of [[3,'#ffe3b7'],[-1,'#6e553d'],[0,'#291a11']]){
       c.fillStyle=ink
       const words='REGIONAL   TICKETS',pitch=(W-18)/words.length
       for(let j=0;j<words.length;j++)c.fillText(words[j],9+pitch*(j+.5),48+dy,pitch*.92)
     }
   })
 }
 function office(X,i){
   // Files, notice board, diffused strip light. These are deep in
   // shadow, more visible when walking past the rails at a low angle.
   const alt=i%2
   plaque('clerks'+alt,X,1.802,.077,1.677,1.492,236,148,(c,w,h)=>{
     const g=c.createLinearGradient(0,0,0,h)
     g.addColorStop(0,'#322b25');g.addColorStop(.34,alt?'#938671':'#897f68')
     g.addColorStop(.52,'#60584e');g.addColorStop(1,'#1a1815')
     c.fillStyle=g;c.fillRect(-2,-2,w+4,h+4)
     const x=alt?113:8,rng=k.rng(220+alt)
     c.fillStyle='#2a2723';c.fillRect(x,40,117,87)
     for(let j=0;j<3;j++){
       const y=39+29*j
       c.fillStyle='#a09377';c.fillRect(x,y,117,2)
       for(let l=0;l<14;l++){
         c.fillStyle=['#927d68','#474d4f','#756253','#58483e'][Math.floor(4*rng())]
         const height=16+7*rng()
         c.fillRect(x+4+8*l,y+28-height,6,height)
         c.fillStyle='#c3b39a';c.fillRect(x+5+8*l,y+15,4,6)
       }
     }
     c.fillStyle='#4f3c2b';c.fillRect(alt?11:132,46,92,56)
     for(let j=0;j<3;j++){
       const x=(alt?17:138)+j*28,y=50+6*rng()
       c.fillStyle=alt&&j===1?'#bba371':'#b5aa9a';c.fillRect(x,y,22,34)
       c.fillStyle='#534439';c.fillRect(x+2,y+2,16,3)
       for(let l=0;l<6;l++)c.fillRect(x+2,y+8+l*4,18*rng(),1)
     }
     const light=c.createRadialGradient(116,13,8,116,13,103)
     light.addColorStop(0,'#ffeac597');light.addColorStop(1,'#ffc99d00')
     c.fillStyle=light;c.fillRect(0,0,w,h)
     c.fillStyle='#ece0ce';c.fillRect(47,12,142,5)
   })
   const x=X+(alt?.39:-.42)
   reveal(x,1.228,1.143,.087,.34,.086,black,stone,19)
   box(x,1.451+i%3*.046,1.163,.46,.302,.069,0x272321,stone,alt?.19:-.16,-.048)
   reveal(X-.06,1.144,1.362,.267,.164,.213,buff)
 }
 function blind(X){
   plaque('shutter',X,1.826,1.768,1.495,1.541,173,148,(c,W,H)=>{
     for(let j=0;j<26;j++){
       c.fillStyle='#4d4031';c.fillRect(0,j*6,W,6)
       c.fillStyle='#ac9672';c.fillRect(0,j*6+1,W,4)
       c.fillStyle='#d3b996';c.fillRect(0,j*6+1,W,1)
     }
     const g=c.createRadialGradient(78,9,5,86,12,138)
     g.addColorStop(0,'#ffd39944');g.addColorStop(1,'#271a0dd8')
     c.fillStyle=g;c.fillRect(0,0,W,H)
     c.fillStyle='#19140f';c.fillRect(18,57,139,47)
     c.fillStyle='#952f21';c.fillRect(17,53,138,46)
     c.textAlign='center';c.fillStyle='#fff9df';c.font='bold 14px Arial'
     c.fillText('Next window',86,72)
     c.translate(86,86)
     c.fillRect(-18,-2,35,4);c.beginPath();c.moveTo(12,-8)
     c.lineTo(21,0);c.lineTo(12,8);c.fill()
   })
 }
 function reader(x){
   // A small pedestal leans the payment keys toward the customer.
   box(x,1.103,1.916,.098,.09,.132,dusk,trim)
   box(x,1.185,1.907,.172,.248,.049,black,stone,0,-.697)
   plaque('pinpad',x,1.205,1.931,.156,.236,89,148,(c,W,H)=>{
     c.fillStyle='#28292a';c.fillRect(-2,-2,W+4,H+4)
     c.fillStyle='#9bbba7';c.fillRect(6,10,77,43)
     c.textAlign='center';c.fillStyle='#12312c';c.font='bold 11px Arial'
     c.fillText('TAP CARD',44,31);c.fillRect(32,38,23,2)
     c.font='bold 13px Arial'
     for(let j=0;j<12;j++){
       const x=7+j%3*26,y=62+Math.floor(j/3)*21
       c.fillStyle=j===9?'#cb443b':j===11?'#49845c':'#565251'
       c.fillRect(x,y,22,18)
       c.fillStyle='#fff6e8';c.fillText('123456789×0✓'[j],x+11,y+14)
     }
   },0,-.697)
 }
 function voice(x,y,z,d){
   // Cast copper surround, perforated sound grille and slotted rivets.
   plaque('speaker',x,y,z,d,d,132,148,(c,W,H)=>{
     c.translate(W/2,H/2);c.scale(W/132,H/132)
     const g=c.createLinearGradient(22,-65,-18,62)
     for(const [at,t] of [[0,'#472609'],[.32,'#ebb873'],[.62,'#725027'],[1,'#efce83']])g.addColorStop(at,t)
     c.fillStyle=g;c.fillRect(-69,-69,138,138)
     for(const [r,ink] of [[59,'#352312'],[56,g],[50,'#55391c'],[47,'#291711'],[44,g]]){
       c.fillStyle=ink;c.beginPath();c.arc(0,0,r,0,tau);c.fill()
     }
     c.fillStyle='#201508'
     for(let j=0;j<5;j++)for(let l=0;l<(j*6||1);l++){
       const a=j?l*tau/(6*j):0
       c.beginPath();c.arc(j*9.7*cos(a),j*9.7*sin(a),3.18,0,tau);c.fill()
     }
     for(const x of sides)for(const y of sides){
       c.beginPath();c.arc(x*52,y*52,5,0,tau);c.fill()
       c.fillStyle='#bf9257';c.fillRect(x*52-3,y*52-1,6,2)
       c.fillStyle='#201508'
     }
   })
 }
 function tickets(s){
   const x=s*17.05
   box(x,.535,.817,21.53,1.04,1.682,sand)
   box(x,.229,1.73,21.66,.37,.29,umber)
   box(x,.675,1.72,21.607,.522,.183,buff)
   box(x,.918,1.747,21.65,.091,.275,wood)
   box(x,1.009,1.406,21.64,.108,1.22,brass,trim)
   box(x,2.904,.842,21.53,.774,1.707,pearl)
   box(x,2.612,1.752,21.64,.215,.367,sand)
   box(x,2.719,1.773,21.76,.054,.448,brass,trim)
   box(x,2.946,1.776,21.76,.409,.429,pearl)
   box(x,3.195,1.78,21.9,.24,.61,pale)
   ticketFascia(x)
   // Opaque party walls reach through to the back office. Each carved
   // stone pier has an individual, metal-capped opaline wall lantern.
   for(let i=0;i<=11;i++){
     const X=x+(i-5.5)*1.925,outer=i===0||i===11
     reveal(X,1.808,.88,.331,1.53,1.754,outer?sand:umber,stone,19)
     reveal(X,1.812,1.746,.303,1.662,.374,pearl,stone,19)
     reveal(X,2.566,1.789,.452,.2,.409,sand)
     reveal(X,1.195,1.775,.361,.276,.394,buff)
     reveal(X,1.337,1.791,.385,.061,.408,pale)
     reveal(X,2.305,1.951,.153,.327,.046,metal,trim)
     reveal(X,2.317,2.008,.117,.25,.087,ivory,glowing)
     for(const t of sides){
       reveal(X+t*.061,2.317,2.047,.014,.265,.025,metal,trim,19)
       reveal(X,2.317+t*.132,2.015,.17,.042,.135,brass,trim)
     }
     if(!outer)reveal(X,.653,1.822,.195,.475,.044,sand,stone)
   }
   function windowAt(i){
     const X=x+(i-5)*1.925,shut=i===0||i===8
     if(shut)blind(X)
     else{
       office(X,i)
       face(X,1.81,1.735,1.521,1.49,boothGlass)
       reader(X-.493)
       // Pick-up opening through the muntins, brass tray, recessed cash slot.
       reveal(X,1.211,1.75,.49,.242,.099,black)
       reveal(X,1.083,1.898,.527,.05,.244,metal,trim)
       reveal(X,1.112,1.91,.423,.015,.193,dusk)
       reveal(X,1.129,2.009,.529,.034,.028,brass,trim)
       for(const t of sides)reveal(X+t*.237,1.124,1.922,.044,.047,.19,brass,trim)
     }
     // The two side grilles and clear central speaking pane are divided by
     // a pair of machined stiles. The fanlight and number lean out above.
     for(const t of sides){
       reveal(X+t*.762,1.805,1.763,.086,1.503,.148,metal,trim,19)
       reveal(X+t*.714,1.804,1.828,.029,1.492,.073,brass,trim,19)
       if(!shut){
         reveal(X+t*.264,1.634,1.8,.054,1.142,.076,brass,trim,19)
         for(let j=0;j<3;j++)reveal(X+t*(.373+j*.118),1.634,1.779,.019,1.142,.037,brass,trim,19)
         reveal(X+t*.49,1.741,1.785,.451,.026,.049,metal,trim,28)
       }
     }
     if(!shut){
       reveal(X,1.34,1.814,.505,.051,.067,brass,trim,28)
       reveal(X,1.736,1.778,.256,.256,.104,metal,trim)
       voice(X,1.736,1.836,.24)
     }
     reveal(X,2.159,1.815,1.436,.062,.157,brass,trim,28)
     reveal(X,2.35,1.759,1.491,.32,.071,wood,trim,16)
     arch(X,2.179,1.838,.671,.295,.04,.038,brass,trim,12)
     for(const t of sides)for(let j=1;j<3;j++){
       const a=pi*j/6,x0=.174*j,dx=.69*sin(a)-x0,h=.318*cos(a)
       reveal(X+t*(x0+.5*dx),2.179+h*.5,1.804,.024,Math.hypot(dx,h),.036,metal,trim,19,0,0,-t*Math.atan2(dx,h))
     }
     reveal(X,2.335,1.847,.351,.257,.098,metal,trim)
     label(String(i+(s>0?12:1)),X,2.335,1.903,.318,.226)
   }
   // The first two windows paint the shutter artwork, speaker, keypad
   // and clerk's office. Keep that initial raster work separate from
   // the long row of mouldings and the six departure-board columns.
   phase(function firstCounters(){windowAt(0);windowAt(1)})
   phase(function remainingCounters(){for(let i=2;i<11;i++)windowAt(i)})
   phase(function trainBoards(){
     box(x,4.279,1.815,20.37,2.119,.377,black)
     for(let j=0;j<3;j++)schedule(x+(j-1)*6.707,2.021,s>0?j:2-j)
     for(const t of sides)box(x+t*10.15,4.299,1.99,.061,2.103,.119,brass,trim)
   })
 }
 function trackBay(x,n){
   const y=1.733
   box(x,2.995,.581,6.78,.969,1.21,sand)
   for(const s of sides)box(x+s*2.586,y,.581,1.608,3.48,1.21,sand)
   passageBay(x,3.56,2.511,1.283,3.54+(n%3)*.349,n)
   box(x,2.674,1.383,3.94,.34,.382,pearl)
   for(const s of sides){
     box(x+s*1.923,1.311,1.324,.33,2.61,.28,buff)
     box(x+s*2.787,1.788,1.232,.672,1.94,.189,wood)
     label(String(n+(s<0?1:0)),x+s*2.79,2.416,1.337,.45,.41,'lit')
     const num=n+(s<0?1:0),idx=(num-23)%3
     plaque('track'+num,x+s*2.79,1.585,1.341,.459,1.087,72,148,(c,W,H)=>{
       const {name,color,town,time,calls,boarding}=service(idx,Math.floor((num-23)/3))
       c.fillStyle='#0e171f';c.fillRect(-1,-1,W+2,H+2)
       c.fillStyle=color;c.fillRect(0,0,W,17)
       c.fillStyle='#fff';c.textAlign='center';c.font='bold 9px Arial'
       c.fillText(name.toUpperCase(),36,12,68);c.font='bold 16px monospace'
       c.fillText(time,36,36)
       c.font='bold 9px Arial';c.fillText(town,36,53,69)
       c.fillStyle='#cdcfca';c.font='7px Arial'
       c.fillText('INTERMEDIATE',36,72);c.fillText('STOPS',36,81)
       for(let j=0;j<3;j++)c.fillText(calls[j],36,94+10*j,63)
       c.fillStyle='#8eda93';c.fillText(boarding?'BOARDING':'ON TIME',36,136)
     })
     box(x+s*1.586,1.408,1.301,.111,2.49,.138,metal,trim)
   }
   box(x,1.407,1.301,.107,2.59,.151,brass,trim)
   box(x,1.029,1.301,3.81,.067,.139,brass,trim)
   label((n+1)+'    TRACKS    '+n,x,3.099,1.226,3.08,.296,'ticket')
   box(x,3.48,1.312,6.82,.195,.61,pearl)
   // Signs on returning angled brackets, legible from either end of the
   // aisle, with a short row of downlights inside the masonry arch.
   for(let s of sides){
     const num=n+(s<0?1:0)
     group(x+s*2.19,3.98,1.11,-s*.415,()=>{
       box(0,0,-.24,.233,.58,1.21,wood)
       box(0,0,.433,1.419,.584,.286,metal,trim)
       box(0,0,.59,1.369,.519,.052,pearl)
       box(0,0,.625,1.168,.324,.033,black)
       label(String(num),.281,.004,.656,.354,.245,'lit')
       label('TRACK',-.195,0,.657,.544,.235,'lit')
       box(0,.314,.432,1.52,.078,.387,brass,trim)
       box(0,-.319,.432,1.483,.065,.367,metal,trim)
       for(let t of sides)rod(.59*t,-.325,.571,0,-.39,.035,.021,metal)
       dot(0,-.444,.087,.071,.06,.069,metal)
     })
     for(let i=0;i<6;i++){
       const X=x+s*(.49+i*.154)
       box(X,2.261,1.337,.018,.365,.046,metal,trim)
     }
   }
   arch(x,2.111,1.399,1.596,.408,.061,.082,brass,trim,16)
   for(let i=-2;i<=2;i++){
     const X=x+i*.627
     box(X,2.374,1.091,.177,.052,.202,brass,trim)
     box(X,2.34,1.091,.106,.029,.105,ivory,glowing)
   }
 }
 function lunettes(x){
   // Clerestories sit proud of the inverted barrel on curved stone drums.
   const y=20.77,r=5.25,z=1.61
   const p=[],uv=[],idx=[]
   for(let j=0;j<=28;j++){
     const a=pi*j/28,X=cos(a),H=sin(a)
     p.push(x+r*X,y,z,x+r*X,y+H*r,z)
     uv.push((1+X)/2,0,(1+X)/2,H)
     if(j){
       const i=j*2
       idx.push(i-2,i-1,i,i,i-1,i+1)
     }
   }
   mesh(p,idx,uv,0xffffff,windows)
   for(let j=-6;j<=6;j++){
     const ht=r*sqrt(1-(j/7)**2)
     reveal(x+r*j/7,y+ht/2,z+.082,.116,ht,.167,dusk,trim,19)
   }
   for(let j=1;j<=3;j++){
     const H=r*j/4,W=r*sqrt(1-(j/4)**2)
     reveal(x,y+H,z+.095,W*2,.122,.199,dusk,trim,28)
   }
   arch(x,y,z+.15,r,r,.193,.21,metal,trim)
   arch(x,y,z+.24,r+.174,r+.174,.78,1.93,pearl)
   arch(x,y,z+.29,r+.87,r+.87,.16,1.91,pale)
   for(let j=0;j<19;j++){
     const a=pi*(j+.5)/19
     box(x+(r+.563)*cos(a),y+(r+.563)*sin(a),z+.28,.407,.334,.16,j%2?sand:pale,stone,0,0,a)
   }
   for(const s of sides){
     for(let j=0;j<4;j++){
       const X=x+s*(5.94+.19*j),H=1.08+j*.61
       box(X,y+H*.525,.97,.19,H,1.3,sand)
     }
     dot(x+s*6.24,y+2.76,1.61,.384,.61,.26,pearl,stone)
     face(x+s*6.235,y+2.58,1.939,.873,.873,rosette)
     for(let j=-2;j<=2;j++){
       box(x+s*6.24+j*.142,y+2.069,1.84,.081,.737,.112,pale,stone,0,0,-.125*j)
       box(x+s*6.22+j*.192,y+3.166,1.813,.192,.713,.143,pale,stone,0,0,-.371*j)
     }
   }
   box(x,y+r+.62,z+.29,.69,.81,.3,pale)
   face(x,y+r+.66,z+.45,.634,.634,rosette)
 }
 // Seasonal cloth pennants on the piers, as in the August 2024 balcony
 // view. Original Hudson, Harlem and New Haven travel poster designs.
 function banners(north){
   const sheet=texture('pennants',512,384,c=>{
     const names=['HUDSON','HARLEM','NEW HAVEN','GRAND CENTRAL']
     const sky=['#176276','#203964','#74203a','#c5892f']
     const line=['#d8ac53','#8296bf','#bb7253','#533330']
     for(let i=0;i<4;i++){
       c.save();c.translate(128*i,0)
       c.fillStyle=sky[i];c.fillRect(0,0,128,384)
       c.fillStyle='#f9e2af';c.textAlign='center'
       c.font='bold 10px Arial';c.fillText(i===3?'NEW YORK CITY':'REGIONAL',64,41)
       c.font='bold 19px Georgia';c.fillText(names[i],64,73,110)
       c.font='12px Georgia';c.fillText(i===3?'TERMINAL':'L I N E',64,91)
       c.lineWidth=1;c.strokeStyle='#f9e5b2';c.strokeRect(5,6,118,372)
       c.beginPath();c.arc(64,184,51,0,tau);c.fill()
       c.save();c.clip();c.fillStyle=line[i]
       if(i===3){
         for(let t=0;t<12;t++){c.save();c.translate(64,184);c.rotate(t*tau/12);c.fillRect(-2,-46,4,10);c.restore()}
         c.lineWidth=4;c.strokeStyle='#442919'
         c.beginPath();c.moveTo(39,170);c.lineTo(64,184);c.lineTo(95,166);c.stroke()
       }else{
         c.beginPath();c.arc(81,158,14,0,tau);c.fill()
         c.beginPath();c.moveTo(7,236)
         for(let j=0;j<7;j++)c.lineTo(7+j*21,168+18*Math.abs(sin(i+j*2.5)))
         c.lineTo(120,236);c.fill();c.fillStyle='#211f37'
         c.fillRect(7,201,117,34)
         for(let j=0;j<6;j++){
           const y=203+j*5
           c.fillStyle='#f8e3b0';c.fillRect(49+j*4%11,y,35-j*4,2)
         }
       }
       c.restore()
       c.font='16px Georgia';c.fillStyle='#faeac4';c.fillText('New York',64,283)
       c.font='10px Arial';c.fillText('GRAND CENTRAL',64,315)
       c.fillText('T E R M I N A L',64,330)
       for(let x=1;x<124;x++){
         c.fillStyle='rgba(0,0,0,'+(.061*(1+cos(.19*x)))+')';c.fillRect(x,1,1,383)
       }
       c.restore()
     }
   })
   for(let s of sides)for(let i=0;i<2;i++){
     const x=(i+.5)*16.25*s,j=north?(s>0?3:1):(s>0?0:2)
     const p=[],uv=[],idx=[]
     for(let m=0;m<=16;m++){
       const u=m/16,X=x+(u-.5)*2.73
       p.push(X,8.19+.031*cos(u*7),.437+.063*sin(u*24),X,17.71,.407)
       uv.push((j+.013+.974*u)/4,0,(j+.013+.974*u)/4,1)
       const a=2*m;if(a)idx.push(a-2,a,a-1,a-1,a,a+1)
     }
     mesh(p,idx,uv,0xffffff,sheet)
     for(let y of [8.17,17.76])rod(x-1.411,y,.406,x+1.411,y,.406,.042,metal)
     for(let t of sides)rod(x+t*1.245,17.75,.362,x+t*1.245,18.886,.284,.018,metal)
   }
 }
 function sideWall(north){
   const bays=[]
   bays.push(function tapestries(){banners(north)})
   // Mezzanine colonnades and the five upper lunettes.
   for(const s of sides){
     if(north){
       box(s*20.96,4.636,-.17,41.92,2.571,.39,sand)
       box(s*35.055,1.718,-.17,13.73,3.474,.39,sand)
     }
     else if(window.WhisperingGallery){
       box(s*17.24,2.97,-.192,22.21,6.04,.381,sand)
       box(s*37.97,2.97,-.192,7.95,6.04,.381,sand)
       box(s*31.17,5.095,-.192,5.65,1.79,.381,pearl)
     }else box(s*24.04,2.97,-.192,35.81,6.04,.381,sand)
     bays.push(function ticketWindows(){
       if(!north)tickets(s)
     })
   }
   if(north){
     for(let i=-3;i<=3;i++)if(i!==0||!window.CentralTracks)bays.push(function gate(){
        trackBay(i*8.27,23+(3-i)*2)
     })
     for(const s of sides)for(let j=0;j<3;j++)box(s*(4.135+8.27*j),2.6,.905,1.471,5.23,1.794,pearl)
   }else{
     box(0,5.22,-.22,12.67,2.83,.51,sand)
     label('VANDERBILT HALL    •    42ND STREET',0,4.376,.086,10.04,.603,'ticket')
     box(0,3.944,.04,12.41,.193,.46,pearl)
     for(const s of sides){
       box(s*6.12,1.98,.027,.392,3.99,.722,pearl)
       box(s*6.13,.241,.111,.494,.39,.77,wood)
     }
   }
   box(0,12.52,-3.89,84.13,14.46,.35,sand)
   box(0,5.71,-1.87,83.86,.29,3.83,buff)
   box(0,19.11,-1.8,83.84,.37,4.14,pearl)
   for(let j=-2;j<=2;j++){
     bays.push(function lunette(){
       const x=16.25*j
       grating(x,12.3,-3.66,11.36,11.39)
       if(north)balusters(x,5.57,.007,13.38)
       if(j%2===0)chandelier(x,11.1,-1.18,19.12,1.54)
       lunettes(x)
     })
   }
   for(let i=-3;i<=2;i++){
     const x=(i+.5)*16.25
     box(x,12.44,-1.827,3.312,13.843,4.063,pearl)
     box(x,6.36,.253,2.42,1.11,.074,dusk)
     for(let j=-5;j<=5;j++)reveal(x+j*.199,6.38,.301,.039,1,.043,metal,trim)
     box(x,18.93,-1.742,3.61,.521,4.38,sand)
   }
   bays.push(function lightBand(){cornice(83.93,19.24,.16)})
   box(0,20.726,.923,83.61,.157,1.85,pearl)
   if(!north){
     const flag=texture('flag',512,270,(c,W,H)=>{
       for(let j=0;j<13;j++){c.fillStyle=j%2?'#fff4de':'#b61e31';c.fillRect(0,j*H/13,W,H/13+1)}
       c.fillStyle='#132450';c.fillRect(0,0,206,H*7/13)
       c.fillStyle='#fff4e0'
       for(let j=0;j<9;j++)for(let i=0;i<6-j%2;i++){
         c.beginPath()
         for(let h=0;h<10;h++){
           const a=h*pi/5-pi/2,r=h%2?2.2:5.92
           c.lineTo(16.99+(i+(j%2)*.5)*34.1+r*cos(a),12.8+15*j+r*sin(a))
         }
         c.closePath();c.fill()
       }
     },{side:T.DoubleSide})
     const p=[],uv=[],idx=[]
     for(let j=0;j<=26;j++){
       const u=j/26,x=(u-.5)*9.83,z=1.35+.102*sin(u*26)+.089*cos(u*13)
       p.push(x,10.23+.08*sin(u*25),z,x,15.4,z);uv.push(u,0,u,1)
       const i=j*2
       if(i)idx.push(i-2,i,i-1,i-1,i,i+1)
     }
     mesh(p,idx,uv,0xffffff,flag)
     for(const s of sides)rod(s*4.9,15.4,1.35,s*5.31,20.52,1.48,.026,metal)
   }
   for(const task of bays)phase(task)
 }
 function informationBooth(){
   // Occupy the inside lane of the booth, clear of the service column,
   // three evenly spaced workstations facing the public. Use the same
   // landmark-local queue and standing pose as other staffed counters.
   if(k.parent?.userData&&k.frame){
     const crew=k.parent.userData.diners??=[],m=k.frame().elements
     for(const i of [2,8,14]){
       const a=tau*i/20,x=1.176*sin(a),z=1.176*cos(a)
       crew.push([m[12]+x*m[0]+z*m[8],m[14]+x*m[2]+z*m[10],
         Math.atan2(m[8],m[10])+a+(i===8?.148:-.157),m[13]+F+.072,0,false,-.076,true,'desk'])
     }
   }
   function lathe(rows,color,m=trim,n=40){
     const g=new T.LatheGeometry(rows.map(([r,h])=>new T.Vector2(r,h)),n)
     add(g,color,m)
   }
   // Booth proportions and lettering compare with Wikimedia Commons
   // File:GCT_Info_Booth.jpg and File:GCT_information_booth.jpg.
   // Thin upright bronze posts and a tungsten band above the folded glazing.
   // The white letter signs have their own illuminated glass, separate from
   // the four round dials as on the concourse information kiosk.
   function legendPanel(top){
     const title=top?'Regional Rail':'REGIONAL'
     plaque('booth'+top,0,2.31,.076,.573,.169,216,64,(c,W,H)=>{
       c.fillStyle='#0c1015';c.fillRect(-2,-2,W+4,H+4)
       c.fillStyle='#e0f7ff';c.textAlign='center'
       c.font='bold 21px Arial';c.fillText(title,W/2,26,W-16)
       c.font='bold 21px Arial';c.fillText(top?'Timetables':'TRAIN INFORMATION',W/2,51,W-10)
     })
   }
   // At the staffed panes leave an opening for the passenger's ticket.
   // The booklet in the holder corresponds to the destination overhead.
   function counter(line){
     const r=service(line,2)
     plaque('next'+line,0,2.31,.076,.573,.169,202,64,(c,W,H)=>{
       c.fillStyle='#0d1217';c.fillRect(-2,-2,W+4,H+4)
       c.fillStyle=r.color;c.fillRect(0,0,W,29)
       c.fillStyle='#fff';c.font='bold 24px Arial';c.fillText(r.time,7,23)
       c.fillText('TRACK  '+r.track,90,23,W-97)
       c.font='bold 22px Arial';c.fillStyle='#ffefa9'
       c.fillText(r.town.toUpperCase(),7,55,W-14)
     })
     face(0,1.834,.019,.589,.662,boothGlass)
     for(const s of sides){
       face(s*.227,1.422,.019,.134,.161,boothGlass)
       reveal(s*.162,1.422,.044,.019,.176,.048,brass,trim,19)
     }
     reveal(0,1.511,.044,.339,.027,.046,brass,trim)
     box(-.021,1.305,.165,.263,.024,.19,umber,trim)
     box(-.021,1.316,.161,.236,.011,.16,dusk,trim)
     // Offset the booklets, rather than coincident covers on one plane.
     group(.209,0,.157,line===1?.078:-.09,()=>{
       box(0,1.3,0,.144,.023,.125,metal,trim)
       box(-.008,1.445,-.026,.106,.267,.037,0xe2d1b6,stone,0,-.17)
       box(.006,1.432,.005,.112,.253,.027,0xfaf1d9,stone,0,-.17)
       plaque('timetableCover'+line,.006,1.435,.023,.109,.246,89,176,(c,W,H)=>{
         c.fillStyle='#eee8dc';c.fillRect(-1,-1,W+2,H+2)
         c.fillStyle=r.color;c.fillRect(0,0,W,108);c.fillRect(0,H-11,W,11)
         c.fillStyle='#fff';c.font='bold 11px Arial';c.fillText('Regional Rail',6,17)
         c.font='bold 20px Arial';c.fillText(r.name.slice(0,-5),6,48,W-12)
         c.fillText('Line',6,69)
         c.font='bold 12px Arial';c.fillText('Timetable',6,94)
         c.fillStyle='#383939';c.font='bold 9px Arial';c.fillText('Grand Central',7,123)
         c.fillText(r.calls[0],7,137)
         c.fillText(['Poughkeepsie','Wassaic','New Haven'][line],7,151,W-11)
         c.fillStyle=r.color;c.fillRect(2,116,2,36)
       },0,-.17)
       box(0,1.329,.054,.143,.036,.017,brass,trim)
     })
   }
   function advisory(){
     reveal(.147,1.434,.148,.166,.294,.045,metal,trim)
     plaque('trainTime',.147,1.434,.175,.149,.273,64,148,(c,W,H)=>{
       c.fillStyle='#104780';c.fillRect(-1,-1,W+2,H+2)
       c.fillStyle='#fff';c.font='bold 12px Arial';c.fillText('TrainTime',4,17,W-8)
       c.fillStyle='#ebefef';c.fillRect(0,29,W,96)
       c.fillStyle='#384652';c.font='bold 12px Arial'
       for(const [j,s] of ['Tickets,','train times','and track','numbers','in one app'].entries())c.fillText(s,5,46+j*16,W-10)
       c.fillStyle='#fff';c.font='bold 10px Arial';c.fillText('Regional Rail',3,140,W-6)
     })
   }
   function masthead(){
     plaque('boothinfo',0,2.751,1.458,1.112,.234,296,64,(c,W,H)=>{
       c.fillStyle='#382c21';c.fillRect(-2,-2,W+4,H+4)
       c.fillStyle='#fffaec';c.fillRect(9,9,46,46)
       c.fillStyle='#493622';c.font='900 21px Arial';c.fillText('RAIL',10,39,42)
       c.fillStyle='#fffdf7';c.font='bold 44px Arial';c.fillText('Information',66,48,W-68)
     })
   }
   lathe([[2.2,.016],[2.2,.188],[2.17,.22],[2.17,1.215],[2.225,1.224],[2.23,1.282],[.044,1.282]],pearl,stone,64)
   lathe([[2.195,.142],[2.225,.143],[2.225,.182],[2.19,.189]],umber,trim,64)
   lathe([[2.169,1.116],[2.189,1.137],[2.189,1.167],[2.217,1.172],[2.232,1.215]],buff,stone,64)
   lathe([[2.206,1.181],[2.31,1.209],[2.322,1.261],[2.289,1.287],[1.827,1.287]],brass,trim,64)
   lathe([[1.85,2.162],[1.964,2.186],[1.964,2.474],[1.877,2.53],[1.552,2.604],[1.528,2.645],[.806,2.619]],metal,trim,40)
   lathe([[1.94,2.427],[2.045,2.443],[2.045,2.472],[1.936,2.49]],brass)
   lathe([[.739,1.28],[.741,2.576],[.85,2.611],[.866,2.682],[.826,2.76],[.454,2.811]],wood)
   lathe([[0,2.711],[1.442,2.741],[1.43,2.874],[.561,2.94],[.39,2.936],[.34,2.953],[.211,2.956],[.175,3.133],[.247,3.185],[.27,3.213],[.24,3.297],[0,3.31]],brass)
   function panelAt(i){
     const a=i*tau/20,s=sin(a),c=cos(a)
     rod(.218*s,2.944,.218*c,.185*s,3.121,.185*c,.015,brass,trim,5)
     dot(.215*s,3.152,.215*c,.036,.038,.036,brass)
     group(1.97*s,0,1.97*c,a,()=>{
       box(-.312,1.87,.048,.044,1.19,.061,metal,trim)
       box(-.312,1.87,.084,.019,1.19,.013,brass,trim)
       box(0,1.313,.031,.631,.052,.064,brass,trim)
       box(0,2.185,.011,.634,.047,.101,brass,trim)
       box(0,2.313,.011,.625,.22,.077,black)
       const staffed=i===2||i===8||i===14
       if(!staffed)face(0,1.759,.019,.589,.814,boothGlass)
       if(i%5===0){
         // Round voice ports and the small upright notice at the counter.
         arcDisk(0,1.832,.034,.095,.095,brass,trim,16)
         arcDisk(0,1.832,.039,.078,.078,metal,trim,16)
         for(let j=-2;j<=2;j++)box(j*.024,1.832,.043,.01,.103-.011*Math.abs(j),.004,dusk,trim)
         advisory()
         legendPanel(false)
       }else{
         if(staffed)counter((i-2)/6)
         else legendPanel(i%3===0)
         if(i%2){
           box(0,1.304,-.173,.241,.039,.22,black)
           box(0,1.467,-.193,.058,.307,.067,dusk)
           box(0,1.63,-.182,.423,.291,.071,black,stone,.16,.11)
           const display=texture('display'+i%3,224,128,(c,W,H)=>{
             const [line,ink]=departureData[i%3]
             c.fillStyle='#0d1920';c.fillRect(0,0,W,H)
             c.fillStyle=ink;c.fillRect(0,0,W,23)
             c.fillStyle='#f7f0da';c.font='bold 15px Arial';c.fillText(line.toUpperCase(),6,17)
             c.font='bold 12px monospace'
             for(let j=0;j<5;j++){
               const r=service(i%3,j)
                c.fillText(r.time,6,41+j*19)
                c.fillText(r.town.toUpperCase(),57,41+j*19,129)
                c.fillText(r.track,194,41+j*19)
             }
           })
           group(.006,1.625,-.141,.16,()=>face(0,0,0,.388,.246,display,0,.11))
         }else{
           box(0,1.317,-.263,.26,.051,.22,black,stone,.25)
           box(.091,1.39,-.263,.086,.079,.264,dusk,stone,.25)
           for(let j=0;j<4;j++)box(-.052,1.354,-.336+j*.035,.091,.016,.021,0xccbc9e,stone,.25)
           if(!staffed){
             box(.142,1.304,.129,.173,.031,.129,0xe8dfc7,stone,.12)
             box(.142,1.321,.129,.151,.006,.105,0x126584,stone,.12)
             box(.14,1.326,.148,.13,.005,.03,0xe2d0ac,stone,.12)
           }
         }
       }
       box(0,2.122,-.183,.526,.034,.06,ivory,glowing)
     })
   }
   // Continue inside the same saved booth frame. The bronze skirt,
   // staffed sectors and cast clock bezels can be built on separate ticks.
   phase(function eastPanels(){for(let i=0;i<10;i++)panelAt(i)})
   phase(function westPanels(){for(let i=10;i<20;i++)panelAt(i)})
   phase(function mastheadRing(){
     for(let i=0;i<8;i++){
       group(0,0,0,i*pi/4,()=>{
         box(0,2.751,1.416,1.17,.249,.069,metal,trim)
         masthead()
         box(0,2.614,1.414,1.185,.031,.099,brass,trim)
         box(0,2.887,1.414,1.185,.031,.099,brass,trim)
         for(let s of sides){
           rod(.55*s,2.653,1.432,.55*s,2.938,1.432,.026,brass)
           if(i%2===0)dot(.55*s,2.995,1.432,.074,.074,.074,ivory,glowing)
         }
       })
     }
   })
   phase(function fourDials(){clockHead(lathe)})
 }
 function clockHead(lathe){
   const dial=texture('opal',384,384,(c,W,H)=>{
     c.translate(W/2,H/2)
     const g=c.createRadialGradient(-48,-60,0,0,0,193)
     g.addColorStop(0,'#fff9ec');g.addColorStop(.77,'#fff3d9');g.addColorStop(1,'#e5b775')
     c.fillStyle=g;c.fillRect(-192,-192,384,384)
     for(const [r,color,line] of [[184,'#82562e',3.2],[163,'#633415',1.6],[160,'#bc995f',1.2]]){
       c.beginPath();c.arc(0,0,r,0,tau);c.lineWidth=line;c.strokeStyle=color;c.stroke()
     }
     // The dial can be ~50px across from the front of the queue. Thicken
     // the inlaid numerals so a mip of the luminous glass retains the ink.
     c.strokeStyle=c.fillStyle='#100c08';c.lineJoin='round';c.lineWidth=2.6
     c.font='bold 47px Georgia';c.textAlign='center';c.textBaseline='middle'
     for(let i=0;i<12;i++){
       const a=i*pi/6,n=String(i||12),x=128*sin(a),y=-128*cos(a)+1
       c.strokeText(n,x,y,55);c.fillText(n,x,y,55)
     }
     for(let i=0;i<60;i++){
       const w=i%5?4.5:7
       c.fillRect(-w/2,-182,w,i%5?8:15)
       c.rotate(pi/30)
     }
   })
   if(!dial.userData.animated){
     dial.color.setRGB(1.23,1.135,1.038)
     dial.userData.animated=true
     dial.customProgramCacheKey=()=> 'gctOpal'
     dial.onBeforeCompile=shader=>{
       shader.uniforms.stationTime=k.time?.value!==undefined?k.time:{value:0}
       shader.fragmentShader='uniform float stationTime;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
         #include <map_fragment>
         vec2 d=vMapUv-.5;
         float t=stationTime+36600.;
         float minute=t*.00174532925;
         float hour=t*.0001454441;
         vec2 M=vec2(sin(minute),cos(minute)),H=vec2(sin(hour),cos(hour));
         float f=min(length(d-clamp(dot(d,M),-.08,.405)*M)-.012,length(d-clamp(dot(d,H),-.074,.292)*H)-.018);
         float aa=clamp(.52*fwidth(d.x),.002,.036);
         f=min(f,length(d-H*.209)-.028);
         float ink=smoothstep(-aa,aa,min(f,length(d)-.034));
         diffuseColor.rgb=mix(vec3(.014,.009,.006),diffuseColor.rgb,ink);
       `)
     }
   }
   dot(0,3.682,0,.397,.438,.397,brass)
   const bezel=new T.TorusGeometry(.351,.061,8,28),rim=new T.TorusGeometry(.308,.012,6,28)
   for(let i=0;i<4;i++)group(0,3.683,0,i*pi/2,()=>{
     arcDisk(0,0,.354,.385,.385,metal,trim,36)
     add(bezel,brass,trim,pose(0,0,.357,1,1,1,0,0,0))
     add(rim,metal,trim,pose(0,0,.411,1,1,1,0,0,0))
     arcDisk(0,0,.406,.305,.305,0xffffff,dial,40)
   })
   lathe([[.148,4.064],[.151,4.103],[.089,4.122],[.084,4.161],[.059,4.166],[.087,4.174],[.093,4.221],[.081,4.243],[.073,4.293],[.019,4.33],[0,4.355]],metal,trim,24)
   for(let i=0;i<14;i++){
     const a=tau*i/14
     dot(.084*sin(a),4.207,.084*cos(a),.014,.029,.014,brass)
   }
 }
 function ceilingPanel(x,y,z,w,d){
   box(x,y,z,w,.185,d,sand)
   for(const s of sides){
     for(let i=0;i<3;i++){
       const W=w-.86*i,D=d-.86*i
       box(x+s*W/2,y-.14*(3-i),z,.275,.158,D,i===1?wood:pearl)
       box(x,y-.14*(3-i),z+s*D/2,W,.158,.275,i===1?wood:pearl)
     }
   }
   box(x,y-.134,z,w-2,.153,d-2,pearl)
 }
 function lightbox(msg,x,y,z,w){
   box(x,y,z,w,.615,.247,dusk)
   label(msg,x,y,z+.13,w-.21,.44,'lit')
   for(const s of sides){
     box(x,y+s*.28,z+.129,w,.031,.042,brass,trim)
     rod(x+w*.39*s,y+.29,z,x+w*.39*s,y+1.69,z,.024,brass)
   }
 }
 function passage(){
   if(window.WhisperingGallery){
     const hall={add,box,dot,rod,mesh,pose,face,material,trim,glowing,ivory,lamp,
       floorMat,grating,chandelier,balusters,lightbox,label}
     window.WhisperingGallery.build(k,hall)
     if(window.CentralArcade)phase(function shuttlePassage(){window.CentralArcade.hall(k,hall)})
     return
   }
   // A short coffered link. South exit and the concourse remain visible
   // through one another to make the walk legible from the pavement.
   box(0,.033,15.65,12.57,.082,15.79,pearl,floorMat)
   for(const s of sides){
     box(s*6.46,2.713,15.6,.52,5.54,15.65,sand)
     box(s*6.1,.26,15.64,.233,.412,15.59,wood)
     box(s*6.1,3.62,15.64,.164,.229,15.59,pale)
     group(s*6.12,0,15.61,-s*pi/2,()=>{
       for(const x of [-5.1,0,5.1]){
         box(x,1.98,0,3.39,2.64,.169,wood)
         label('GRAND CENTRAL TERMINAL',x,2.95,.112,3.22,.307)
         const map=texture('route',256,192,(c,w,h)=>{
           c.fillStyle='#e8d9b8';c.fillRect(0,0,w,h)
           c.lineJoin='round';c.lineWidth=3
           const ink=['#29558b','#b7522b','#95752c','#317c5c']
           for(let i=0;i<4;i++){
             c.strokeStyle=ink[i];c.beginPath()
             c.moveTo(116,180);c.lineTo(116+i*8,133);c.lineTo(50+i*41,92);c.lineTo(50+i*41,28);c.stroke()
             for(let j=0;j<6;j++){
               c.fillStyle=ink[i];c.fillRect(48+i*41,28+j*12,5,4)
               c.fillStyle='#6d6859';c.fillRect(55+i*41,28+j*12,22,2)
             }
           }
           c.fillStyle='#352c25';c.font='bold 11px Georgia';c.fillText('REGIONAL   /   NEW YORK',22,17)
         })
         if(x===0)face(x,1.766,.106,3.03,1.969,map)
         else {
           const hudson=x*s>0
           plaque('poster'+hudson,x,1.758,.113,3.01,1.953,384,240,(c,w,h)=>{
             const g=c.createLinearGradient(0,0,0,h)
             g.addColorStop(0,hudson?'#246478':'#23424d');g.addColorStop(.72,hudson?'#dfbf6d':'#de8147')
             c.fillStyle=g;c.fillRect(0,0,w,h)
             c.fillStyle='#ffe4a2';c.beginPath();c.arc(267,118,44,0,tau);c.fill()
             c.fillStyle='#386464'
             c.fill(new Path2D('M0 84 L34 98 L83 84 L129 136 L172 113 L212 131 L286 103 L341 135 L384 87 L384 240 L0 240Z'))
             if(hudson){
               c.fillStyle='#0a3238';c.fill(new Path2D('M0 123 L81 112 L170 186 L122 240 L0 240Z M384 96 L272 149 L214 240 L384 240Z'))
               c.fillStyle='#c9cc9d';c.fill(new Path2D('M109 240 Q285 199 177 160 L206 159 Q275 201 196 240Z'))
             }else{
               const r=k.rng(1920);c.fillStyle='#1e2521'
               c.fillRect(0,178,w,62)
               for(let j=0;j<30;j++)c.fillRect(j*13,110+r()*59,14,94)
               c.fillRect(222,89,29,117);c.fillRect(226,75,21,21);c.fillRect(235,53,3,51)
               c.fillStyle='#ffcb6c'
               for(let j=0;j<133;j++)c.fillRect(6*Math.floor(64*r()),151+6*Math.floor(10*r()),2,3)
             }
             c.strokeStyle='#e2bc77';c.lineWidth=2;c.strokeRect(6,6,w-12,h-12)
             c.fillStyle='#fff1c5';c.textAlign='center';c.font='bold 31px Georgia'
             c.fillText(hudson?'HUDSON VALLEY':'NEW YORK CITY',192,42)
             c.font='bold 12px Arial';c.fillText('BY   R A I L',192,62)
           })
         }
         box(x,3.193,.191,3.49,.097,.343,metal,trim)
         box(x,3.145,.29,2.96,.043,.087,ivory,glowing)
       }
     })
   }
   for(let i=0;i<3;i++){
     const Z=10.74+i*4.97
     ceilingPanel(0,4.79,Z,12.78,5.02)
     for(const s of sides)box(s*3.31,4.521,Z,2.91,.106,1.31,ivory,glowing)
   }
   group(0,0,21.89,0,()=>{
     lightbox('MAIN CONCOURSE   ↑   TRAINS',0,3.324,0,5.86)
     group(0,3.324,-.131,pi,()=>label('42ND STREET   ↑   EXIT',0,0,0,5.61,.44,'lit'))
   })
   group(0,0,9.21,pi,()=>{
     lightbox('42ND STREET   ↑   EXIT',0,3.33,0,5.65)
     group(0,3.33,-.131,pi,()=>label('MAIN CONCOURSE   ↑   TRAINS',0,0,0,5.45,.44,'lit'))
   })
 }
 function southDoors(){
   // Two fixed banks flank the open bronze leaves. Call from the exterior
   // coordinate frame. The upper façade and closed glass remain untouched.
   for(const s of sides){
     const X=s*6.51
     box(X,2.125,39.96,6.75,4.24,1.82,wood)
     for(const t of sides)group(X,0,39.94+t*.951,t<0?pi:0,()=>{
       for(let i=0;i<5;i++){
         const x=(i-2)*1.28
         box(x,1.47,.065,1.25,2.84,.124,metal,trim)
         face(x,1.55,.138,1.126,2.49,bronzeWindows)
         for(const y of [.239,1.134,2.773])box(x,y,.16,1.243,.104,.069,brass,trim)
         rod(x+.373,.942,.222,x+.373,1.646,.222,.027,brass)
         box(x,3.84,.094,1.124,.273,.07,ivory,glowing)
       }
       if(t>0)label('GRAND CENTRAL TERMINAL',0,3.238,.117,5.34,.488)
       else label('EXIT',s*1.64,3.238,.117,1.17,.488)
     })
     box(s*3.195,1.864,39.97,.226,3.666,2.108,metal,trim)
     group(s*3.566,0,40.88,-s*(pi/2-.045),()=>{
       for(const t of sides)box(t*.649,1.64,.649,.077,3.075,.081,brass,trim)
       for(const y of [.109,.31,1.19,3.16])box(0,y,.649,1.31,.083,.092,brass,trim)
       face(0,1.68,.649,1.27,2.91,glass)
       rod(.43,.88,.737,.43,1.526,.737,.034,brass)
     })
   }
   box(0,4.53,39.95,20.04,2.03,2.056,pearl)
   box(0,3.937,40.96,6.3,.82,.213,dusk)
   label('GRAND CENTRAL TERMINAL',0,3.925,41.08,5.99,.582)
   group(0,0,38.86,pi,()=>label('42ND STREET    •    EXIT',0,3.968,0,5.31,.552))
   for(let j=-4;j<=4;j++)box(j*.65,3.496,39.98,.243,.043,1.768,ivory,glowing)
 }
 // Small waiting groups recalled from the historic photographs of
 // Vanderbilt Hall. Their footprint stays outside the through path.
 function waitingBench(){
   box(0,.439,0,5.63,.102,.819,wood,trim)
   for(let j=-3;j<=3;j++)box(0,.505,j*.106,5.54,.052,.096,j%2?0x7c4929:0x8a5233,trim)
   box(0,.688,-.372,5.52,.31,.126,0x693a20)
   box(0,1.291,-.419,5.69,.107,.161,wood,trim)
   box(0,1.331,-.417,5.71,.043,.19,0x97603e,trim)
   for(let j=-24;j<=24;j++)box(j*.113,1.048,-.399,.069,.521,.099,0x834923,trim,0,-.08)
   for(let j=-2;j<=2;j++){
     const x=j*1.357
     box(x,.284,0,.14,.43,.71,wood)
     box(x,.704,.276,.112,.394,.124,wood)
     box(x,.877,0,.134,.09,.83,wood,trim)
     box(x,.873,-.382,.108,.88,.121,wood)
     box(x,.885,.412,.145,.079,.067,metal,trim)
   }
 }
 function palm(){
   rod(0,F,0,0,.753,0,.393,wood,trim,12)
   rod(0,.638,0,0,.728,0,.42,brass,trim,12)
   for(let i=0;i<9;i++){
     const a=2.4*i,W=.48+rand()*.39,Y=1.34+rand()*.92
     group(0,0,0,a,()=>{
       rod(0,.719,0,.12*W,1.34,0,.024,0x4b4d24,stone,5)
       const p=[],idx=[]
       for(let j=0;j<=7;j++){
         const t=j/7,x=.12*W+W*t,y=1.3+(Y-1.3)*sin(t*2.27),r=.01+.133*sin(t*pi)
         p.push(x,y,.005,x-.061,y-.053,r,x-.061,y-.053,-r)
         if(j){
           const k=j*3
           idx.push(k-3,k-2,k,k,k-2,k+1,k-3,k,k-1,k-1,k,k+2)
         }
       }
       mesh(p,idx,[],i%2?0x47602d:0x53682e)
       mesh(p,idx.reverse(),[],i%2?0x53682e:0x738052)
     })
   }
 }
 function vanderbilt(){
   box(0,.033,30.96,71.78,.082,15.87,pearl,floorMat)
   box(0,.033,39.99,6.4,.082,2.31,sand,floorMat)
   box(0,.083,38.31,5.88,.021,1.88,black)
   for(const x of [-30,-18,-6,6,18,30])ceilingPanel(x,14.41,30.99,12.09,16.14)
   for(const s of sides){
     phase(function waitingArea(){
       for(const x of [-26,-15,15,26])group(x,0,31+3.9*s,s>0?pi:0,waitingBench)
       for(const x of [-31.6,-9.36,9.36,31.6])group(x,0,31+4.5*s,0,palm)
     })
   }
   for(const x of [-24,-12,0,12,24]){
     phase(function vestibulePendant(){
       chandelier(x,9.71,30.88,14.29,1.908)
       rod(x,13.92,30.88,x,14.38,30.88,.79,metal)
     })
   }
   for(const s of sides){
     phase(function waitingRoomArches(){
       group(0,0,s>0?23.16:38.87,s>0?0:pi,()=>{
         box(0,9.561,-.38,72.36,10.029,.68,pearl)
         for(const t of sides){
           box(21.14*t,2.44,-.364,29.8,4.929,.68,sand)
           if(s<0)box(8.09*t,2.404,.102,3.41,4.857,.244,sand)
         }
         box(0,4.644,.038,72.13,.419,.269,pale)
         for(const x of [-32,-16,16,32]){
           box(x,6.961,.293,1.13,13.943,1.22,pearl)
           box(x,.54,.371,1.31,.95,1.39,buff)
           box(x,13.37,.404,1.38,.501,1.408,pale)
           box(x,13.67,.54,1.573,.273,1.76,sand)
         }
         for(let j=-2;j<=2;j++){
           const X=j*12
           grating(X,9.18,.112,8.39,7.926)
           box(X,5.21,.213,8.89,.283,.43,pale)
           if(!j)continue
           grating(X,1.72,.079,4.86,3.12)
           for(const t of sides)box(X+t*2.64,1.77,.168,.31,3.61,.472,buff)
           box(X,3.651,.249,5.82,.289,.528,pearl)
           label('VANDERBILT HALL',X,3.666,.527,3.627,.254)
         }
         if(s>0){
           box(0,4.085,.083,12.31,1.014,.218,sand)
           label('MAIN CONCOURSE',0,4.153,.213,6.24,.589,'ticket')
         }
       })
       group(s*35.68,0,31.04,-s*pi/2,()=>{
         box(0,7,-.205,16.29,14.37,.451,sand)
         grating(0,8.58,.058,7.3,8.11)
         for(const x of [-4.83,0,4.83])grating(x,1.781,.069,3.714,3.361)
         label('VANDERBILT HALL',0,3.981,.076,5.89,.651,'ticket')
       })
     })
   }
 }
 function main(){
   box(0,.026,-10,84.01,.098,36.69,0xe5cdb4,floorMat)
   phase(function starVault(){
     ceiling()
   })
   for(const s of sides){
     phase(function grandStaircase(){
       group(s*41.93,0,-10,-s*pi/2,()=>{endWall();phase(function gallery(){balcony(s)})})
     })
     phase(function sideBays(){
       group(0,0,-10+s*18.315,s>0?pi:0,()=>sideWall(s<0))
     })
   }
   phase(function opal(){
     group(0,0,-10,0,informationBooth)
   })
   phase(function passageWay(){
     entryWing=true
     passage()
   })
   phase(function waitingHall(){
     vanderbilt()
   })
   phase(function streetDoors(){
     southDoors()
   })
 }
 main()
 phase(function stationLayers(){
   const basement=new Set(['diningTerrazzo','diningMarble','oysterOak','porcelain','gingham'])
   const incline=new Set(['guastavino','concoursePaving','rampMarble'])
   for(const [name,m] of Object.entries(cache))if(m?.isMaterial)
     m.userData.terminalLayer=basement.has(name)?4:incline.has(name)?2:hallMaterials.has(m)?8:1
   for(const [m,layer] of [[k.shared.gctVault?.atlas?.mat,2],[k.shared.gctVault?.glass,4],[k.shared.gctDining?.atlas?.mat,4]])
     if(m)m.userData.terminalLayer=layer
 })
}
window.CentralHall={build,walk,walls,block,prepareView}
})()

