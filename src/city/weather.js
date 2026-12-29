'use strict'
// Rain in the same metre coordinates as the terrain, moving vehicles and
// camera. A wet ground fragment tags the linear framebuffer. Its reflection
// can then use the current street, including passing traffic and signs.
;(()=>{
const {abs,min,max,sin,cos}=Math
const unit=x=>x>1?1:x>0?x:0

// The normal and authored stone / asphalt variation are already present
// in the source material. Share a single tag interval across all paving
// programs. Other HDR alpha bands belong to traffic (<0) and lakes (>2).
const paving={
 ground:`float wxKind=floor(cpType+.5);
   float wxBase=(wxKind==22.||wxKind==24.||wxKind==25.)?.64:wxKind==7.?.33:wxKind==0.?.90:
      (wxKind==1.||wxKind==23.?.43:
      (wxKind==5.?.76:
      (wxKind==11.||wxKind==12.||wxKind==13.?.55:
      (wxKind==2.||wxKind==15.||wxKind==17.||wxKind==18.?.29:0.))));
   wxBase*=clamp(1.09-.45*length(cpNormal),.72,1.03);`,
 paint:'float wxBase=.75;',
 road:'float wxBase=.91;',
 setts:`float wxBase=.79+.16*(1.-arm.b)+.087*joint+
                          .09*(1.-smoothstep(.08,.91,curb));`,
 stone:'float wxBase=.73;',
 walk:'float wxBase=.46;',
 landing:'float wxBase=clamp(.53+.12*gangwayGrain,.18,.68),wxExposed=gangwayOpen;',
 // The waterfront shares one material across the promenades, lamps,
 // boats and planting beds. Follow joints in the boards and slabs.
 pier:`float wxBase=.0,wxExposed=1.;
   if(useType>.5&&useType<2.5){
     wxBase=useType<1.5?clamp(.49+.251*joint+.092*grain.x,.13,.63):
                          clamp(.567+.171*joint+.064*pore.y,.31,.69);
     if(hrpPlace>2.5&&abs(hrp.y-7.04)<4.13&&tide<7.09)
       wxExposed=1.-smoothstep(-.17,1.24,min(hrp.x+2.57,54.27-hrp.x));
   }`,
 // A common program handles the lift span, approaches and both
 // concrete paths. Their existing metric map sets the distinction.
 lift:`float wxBase=bbSize.y>.5?.469+.126*wetted:
                 (bbSize.x<2.?.637+.087*envelope:.838+.046*track+.091*soil);`,
 bridge:`float wxBase=mix(.91,.59,smoothstep(.13,.29,vColor.r));`,
 promenade:'float wxBase=bridgePoint.y<.001?.66:.0;',
 terrace:`vec3 wxTile=cameraPosition-vViewPosition*mat3(viewMatrix);
   float wxBase=wxTile.y>200.&&wxLid(wxTile)==.0?
      .61*(1.-smoothstep(19.,26.,length(vViewPosition))):.0;`,
 // SUMMIT's custom exhibit material uses local space. Its upper floor,
 // lower mirrored galleries and ceilings all share the same program.
 summit:`vec3 wxDelta=(airFrame*vec4(cameraPosition,1.)).xyz-vec3(.0,319.4,.0)-airXYZ;
   vec3 vViewPosition=mat3(viewMatrix)*(wxDelta*mat3(airFrame));
   vec3 normal=mat3(viewMatrix)*(airN*mat3(airFrame));
   float wxBase=.0;
   if(abs(airXYZ.y-13.32)<.046&&airID>6.5&&airID<8.5&&wxLid(cameraPosition-wxDelta*mat3(airFrame))==.0)
     wxBase=.55*(1.-smoothstep(19.,26.,length(vViewPosition)));`,
 highline:`float wxBase=.0,wxExposed=1.;
   if(hlPos.y>.2&&hlWater<=.0){
     if(hlId==1.)wxBase=.55;
     else if(hlId==11.||hlId==12.)wxBase=.17;
     if(wxBase>.0&&hlPos.z>1217.){
       // Wind drives spray beyond each edge of the roof. The first
       // course of pavers dries gradually as the path enters cover.
       float wxMarket=min(9.025-abs(hlPos.x-204.975),31.-abs(hlPos.z-1251.2));
       float wxArcade=min(13.9-abs(hlPos.x-233.03),14.42-abs(hlPos.z-1409.7));
       float wxOverhang=(hlPos.x-250.)/33.4;
       float wxHotel=min(16.7-abs(hlPos.x-266.7),
         min(hlPos.z-1486.15-8.95*wxOverhang,1500.51+8.82*wxOverhang-hlPos.z));
       wxExposed=1.-smoothstep(-.14,1.42,max(wxMarket,max(wxArcade,wxHotel)));
     }
   }`,
 gravel:'float wxBase=.19;',
 iron:'float wxBase=.79;'
}
// The direct renderer has no colour or depth buffer to march. Retain
// the position, orientation and mean light of a few large LED faces.
// Intersect a wet ray with their actual rectangles, blurring the sample
// footprint more along the vertical than across a sign. No extra pass.
const panelLimit=10
const panelGLSL=`
uniform int wxBoards;
uniform vec4 wxBoard[${panelLimit*3}];
vec3 wxScreens(vec3 p,vec3 ray,float pool){
  vec3 glow=vec3(.0);
  for(int j=0;j<${panelLimit};j++){
    if(j>=wxBoards)break;
    vec4 center=wxBoard[j*3],face=wxBoard[j*3+1];
    float cosine=-dot(face.xy,ray.xz);
    vec3 delta=p-center.xyz;
    float front=dot(face.xy,delta.xz);
    if(cosine<.057||front<=.0)continue;
    float t=front/cosine;
    if(t>155.)continue;
    vec3 hit=delta+t*ray;
    vec2 q=vec2(dot(hit.xz,vec2(face.y,-face.x)),hit.y);
    vec2 margin=vec2(.25,.47)+t*vec2(.044,.119)*(1.-.642*pool);
    vec2 edge=1.-smoothstep(-margin,margin,abs(q)-face.zw);
    float coverage=edge.x*edge.y*smoothstep(.054,.38,cosine);
    coverage*=center.w*(1.-smoothstep(89.,155.,t));
    glow=max(glow,wxBoard[j*3+2].rgb*coverage);
  }
  return glow;
}
`
function billboards(k){
 const {T,eye}=k,groups=new WeakMap(),active=new Set(),candidates=[]
 const pos=new T.Vector3(),axis=new T.Vector3(),forward=new T.Vector3()
 const last=new T.Vector3(Infinity,Infinity,Infinity),heading=new T.Vector3()
 const data=new Float32Array(panelLimit*12),size={value:0}
 const uniforms={wxBoard:{value:data},wxBoards:size}
 let changed=true,disposed=false
 function register(x,y,z,w,h,hex){
   if(!(w>.61&&h>1.17&&w*h>6.2))return
   const root=k.parent,frame=k.frame()
   let row=groups.get(root)
   if(!row){
     row={root,panels:[],shown:false}
     groups.set(root,row)
     row.add=()=>{if(!disposed){active.add(row);changed=true}}
     row.remove=()=>{active.delete(row);changed=true}
     root.addEventListener('added',row.add)
     root.addEventListener('removed',row.remove)
     if(root.parent||root===k.scene)row.add()
   }
   const center=new T.Vector3(x,y,z).applyMatrix4(frame)
   const normal=new T.Vector3(0,0,1).transformDirection(frame)
   row.panels.push({center,normal,tint:new T.Color(hex),w,h,x:0,y:0,z:0,s:0,c:0,score:0})
   changed=true
 }
 function update(){
   if(!active.size){size.value=0;return}
   for(const row of active){
     let p=row.root
     while(p&&p!==k.scene&&p.visible)p=p.parent
     const visible=p===k.scene
     if(visible!==row.shown){row.shown=visible;changed=true}
   }
   forward.set(0,0,-1)
   if(k.camera)forward.applyQuaternion(k.camera.quaternion)
   if(!changed&&eye.distanceToSquared(last)<.81&&forward.dot(heading)>.9981)return
   changed=false;last.copy(eye);heading.copy(forward)
   candidates.length=0
   for(const row of active){
     if(!row.shown)continue
     row.root.updateWorldMatrix(true,false)
     const frame=row.root.matrixWorld
     for(const q of row.panels){
       pos.copy(q.center).applyMatrix4(frame)
       const x=pos.x-eye.x,z=pos.z-eye.z,dy=pos.y-eye.y
       const d2=x*x+z*z
       if(d2>158*158||dy< -q.h*.5)continue
       axis.copy(q.normal).transformDirection(frame)
       const face=-axis.x*x-axis.z*z,along=forward.x*x+forward.z*z
       if(face<.57||along< -q.w*.5)continue
       const d=Math.sqrt(d2)
       q.score=q.w*min(q.h,22)*min(1,face/(.63*d))*(.27+.73*unit(along/d))/(31+d2+dy*dy)
       q.x=pos.x;q.y=pos.y;q.z=pos.z;q.s=axis.x;q.c=axis.z
       candidates.push(q)
     }
   }
   // Fade marginal faces as they leave the selection. A moving viewer
   // may see more than ten signs, especially at the north end of Duffy.
   candidates.sort((a,b)=>b.score-a.score)
   size.value=min(panelLimit,candidates.length)
   const cutoff=candidates[panelLimit]?.score||0
   for(let j=0;j<size.value;j++){
     const q=candidates[j],i=j*12
     data[i]=q.x;data[i+1]=q.y;data[i+2]=q.z
     data[i+3]=cutoff?unit((q.score/cutoff-1)*4.2):1
     data[i+4]=q.s;data[i+5]=q.c;data[i+6]=q.w*.5;data[i+7]=q.h*.5
     q.tint.toArray(data,i+8)
   }
 }
 function dispose(){
   disposed=true
   for(const row of active){
     row.root.removeEventListener('added',row.add)
     row.root.removeEventListener('removed',row.remove)
   }
   active.clear();candidates.length=0;size.value=0
 }
 return {register,update,uniforms,dispose}
}
// Preserve shader chunks so architectural lighting can still be applied
// afterwards. Reuse the assembled source for other tiles of the same type.
function coat(s,kind,u,hdr,cached,panels){
 if(!paving[kind]||s.uniforms.wxState)return
 const out='#include <opaque_fragment>',source=s.fragmentShader
 if(!source.includes(out))return
 s.uniforms.wxState=u.wxState
 if(!hdr)s.uniforms.wxSky=u.wxSky
 const elevated=kind==='terrace'||kind==='summit'
 if(elevated)Object.assign(s.uniforms,{wxDeck:u.wxDeck,wxGridLocal:u.wxGridLocal})
 if(panels)Object.assign(s.uniforms,panels.uniforms)
 const old=cached[kind]
 if(old?.source===source&&old.hdr===hdr){s.fragmentShader=old.result;return}
 // Surveyed gutters and worn wheel paths hold more water than a road's
 // crown. Keep park, grass and water classifications entirely separate.
 const drainage=kind==='ground'&&source.includes('float cpDrainage')?`
   if(wxKind==0.)wxBase*=.685+.49*cpDrainage;
   else if(wxKind==1.||wxKind==11.||wxKind==23.)wxBase*=.857+.51*cpDrainage;`:
   kind==='paint'&&source.includes('float scuff=mix')?`
   wxBase=clamp(.613+.138*scuff+.081*rub+.053*renewal,.57,.89);`:
   kind==='stone'&&source.includes('float tsSteel=')?`
   wxBase=clamp(.703+.105*tsR+.197*tsSteel-.188*tsJ*tsNear,.47,.929);`:''
 // Reuse the noise and grit already bound to the material. A strip of
 // worn paint over asphalt should pick up the same low-lying puddle.
 const grainAt=kind==='ground'&&source.includes('vec4 cpRandom(')?p=>'cpRandom('+p+')':
   kind==='paint'&&source.includes('sampler2D cpNoise')?p=>'texture2D(cpNoise,('+p+')/256.)':
   source.includes('vec4 snowise(')?p=>'snowise('+p+')':null
 const relief=!hdr&&grainAt?`
    vec4 wxBed=${grainAt('wxUV*vec2(.4352,.31488)')};
    vec2 wxWarp=mat2(1.26,.931,-.931,1.26)*wxUV+wxBed.zw;
    vec4 wxPatch=${grainAt('wxWarp')};
    float wxLevel=.58*wxBed.y+.32*wxPatch.r+.10*wxPatch.w;
    vec2 wxSlope=(wxPatch.zw-.5)*.054;`:`
    float wxLevel=.5+.16*sin(wxUV.x*1.9+wxUV.y+.46*cos(wxUV.x*4.))+
                       .109*cos(wxUV.y*4.7-wxUV.x*2.4)+.078*sin(wxUV.x*8.2+wxUV.y*9.);
    vec2 wxSlope=vec2(.015,-.02)*(wxLevel-.5);`
 const wear=kind==='stone'&&source.includes('vec3 spill=returnGlow(')?`
    wxLevel+=clamp(.35*grain+.12*(sel-.34),-.112,.087);
    wxSlope+=clamp(.21*vec2(grain,sel-.34),vec2(-.043),vec2(.043));`:
   kind==='stone'&&source.includes('vec3 tsGrit=')?`
    wxLevel+=clamp(.45*(tsWear-.19)-.17*tsJ*tsNear,-.11,.092);
    wxSlope+=clamp(.28*(vec2(tsWear,tsGrit.g)-.19),vec2(-.036),vec2(.036));`:''
 const direct=hdr?'':`
    // The direct path has no HDR depth texture. Use the same surveyed
    // lamp locations and a thin Fresnel coat over the material normal.
    vec3 wxEye=normalize(vViewPosition)*mat3(viewMatrix);
    vec3 wxP=cameraPosition-vViewPosition*mat3(viewMatrix);
    vec2 wxUV=wxP.xz;
    ${relief}
    ${wear}
    float wxPool=smoothstep(.581,.713,wxLevel+.215*(wxBase-.72));
    vec3 wxG=normalize(mix(wxN,vec3(0.,1.,0.),.79*wxPool));
    float wxRim=1.-clamp(dot(wxEye,wxG),0.,1.);
    float wxAngle=wxRim*wxRim;
    float wxGlint=.031+.21*wxAngle*wxAngle;
    float wxAmount=wxFilm*(.12+.51*wxBase+.35*wxPool);
    outgoingLight+=(wxSky+vec3(.016,.026,.044)*wxState.w)*wxAmount*wxGlint;
    ${panels?`
    if(wxBoards>0&&wxRim>.05){
      vec3 wxPaneN=mix(wxG,vec3(0.,1.,0.),.49);
      wxPaneN.xz+=wxSlope*(1.-.66*wxPool);
      vec3 wxPaneR=reflect(-wxEye,normalize(wxPaneN));
      vec3 wxLED=wxScreens(wxP,wxPaneR,wxPool);
      outgoingLight+=wxLED*wxAmount*(.069+.14*wxAngle+.098*wxPool)*(.58+.42*wxState.w);
    }`:''}
    #ifdef CITY_NIGHT
      if(nxRetail.y>.001&&wxRim>.045){
        vec3 wxRay=reflect(-wxEye,wxG);
        vec3 wxLight=nightReflection(wxP,wxRay,.168-.082*wxPool);
        outgoingLight+=wxLight*wxAmount*(.126+.162*wxAngle+.149*wxPool);
      }
    #endif`
 const result='uniform vec4 wxState;\n'+(hdr?'':'uniform vec3 wxSky;\n')+(panels?panelGLSL:'')+
  (elevated?deckGLSL:'')+
  source.replace(out,`
  float wxTag=0.;
  if(wxState.x>.0001){
   ${paving[kind]}
   ${drainage}
   vec3 wxN=normal*mat3(viewMatrix);
   float wxCoat=smoothstep(.68,.93,wxN.y)*(1.-smoothstep(95.,217.,length(vViewPosition)));
   ${kind==='highline'||kind==='pier'||kind==='landing'?'wxCoat*=wxExposed;':''}
   if(wxBase>.01&&wxCoat>.001){
    float wxFilm=wxState.x*wxCoat;
    // Hold detail in a dark, unlit aggregate without lifting the lamp
    // reflections or flattening the contrast across a marked crossing.
    float wxLuma=dot(outgoingLight,vec3(.2126,.7152,.0722));
    float wxLow=wxState.w*(1.-smoothstep(.004,.043,wxLuma));
    vec3 wxTint=vec3(.453,.489,.53)+vec3(.207,.187,.153)*wxLow;
    outgoingLight*=mix(vec3(1.),wxTint,wxFilm*(.58+.42*wxBase));
    wxTag=wxCoat*min(.99,wxBase);
    ${direct}
   }
  }
  ${out}
  ${hdr?'if(wxTag>.001)gl_FragColor.a=1.064+.909*wxTag;':''}
  `)
 cached[kind]={source,result,hdr}
 s.fragmentShader=result
}

window.CityWeather=function CityWeather(k){
 if(k.renderer?.capabilities?.isWebGL2===false)return
 const {T,eye}=k,velocity=new T.Vector2(),windVelocity={value:velocity}
 const state=new T.Vector4(0,0,0,0),sky=new T.Color(),drift=new T.Vector2()
 const previous=new T.Vector3(),speed=new T.Vector3()
 const screen=new T.Vector4(0,1,0,2),flow=new T.Vector2(0,1)
 const hardware=!new URLSearchParams(window.location?.search||'').has('noRainGlass')
 const glassEnabled=!k.eco&&hardware
 let blades=null
 const u={wxState:{value:state},wxSky:{value:sky},wxWind:windVelocity,
          wxDrift:{value:drift},wxSpeed:{value:speed},wxShelter:{value:0},
          wxRelief:{value:null},wxGlass:{value:screen},wxFlow:{value:flow},wxReach:{value:null}}
 let wet=0,rain=0,wind=0,seen=false,hdr=false,underCover=false
 const cached=Object.create(null)
 const tracks=wheelPath(k,u)
 const panels=k.eco?billboards(k):null
 const cover=shelter(k,u),film=reflection(k,u),effects=precipitation(k,u)
 function update(time,dt){
   const a=k.atmosphere||{},light=k.daylight
   rain=unit(a.rain)
   wet=max(unit(a.wet),rain)
   const breeze=max(0,min(3,a.wind??1))
   const gust=.91+.16*sin(time*.93)+.11*cos(time*.41)+.073*sin(time*1.81)
   wind=min(7,(1.34+2.08*rain)*breeze*gust)
   const cross=.083*sin(time*.366)+.042*cos(time*1.43)
   velocity.set(.914-.406*cross,.406+.914*cross).multiplyScalar(wind)
   const seconds=max(0,min(.09,dt||0))
   const c=k.playerCar,driving=c?.active&&!c.parked
   const moving=driving?unit(abs(c.speed||0)/19):0
   // Foliage and open water still need the breeze on a dry day. Freeze
   // the wet uniforms and leave the precipitation out of the draw list.
   if(!wet){
     blades?.update(seconds,0,moving,driving)
     if(seen){
       tracks.clear();effects.clear();screen.x=0;flow.set(0,1)
       state.set(0,0,0,0);drift.set(0,0)
       seen=false;underCover=false
     }
     return
   }
   drift.addScaledVector(velocity,seconds)
   state.set(wet,rain,time,unit(light?.night??light?.uniforms?.nyNight?.value))
   const horizon=light?.horizon||light?.uniforms?.nyHorizon?.value||k.scene.fog?.color
   if(horizon?.isColor)sky.copy(horizon)
   else if(horizon?.isVector3)sky.setRGB(horizon.x,horizon.y,horizon.z)
   else sky.setRGB(.55,.617,.72)
   const distance2=seen?eye.distanceToSquared(previous):Infinity
   if(seconds>.001&&distance2<12){
     speed.subVectors(eye,previous).multiplyScalar(1/seconds).clampLength(0,43)
   }else speed.set(0,0,0)
   previous.copy(eye);seen=true
   underCover=cover.update()
   // Integrate the extra airflow instead of multiplying the elapsed time
   // by the current speed. Accelerating after a long stop then leaves
   // each bead on the same part of the pane. Under a bridge, let the
   // motor clear the remaining water before it parks.
   if(c?.active){
     flow.x=(flow.x+.084*moving*seconds)%1
     const hidden=cover.carRoof(c)
     flow.y=distance2>900?+!hidden:unit(flow.y+seconds*(hidden?-.726:3.82))
   }else flow.y=1
   blades?.update(seconds,rain*flow.y,moving,driving)
   panels?.update()
   if(hdr)tracks.update(time)
   if(glassEnabled){screen.x=.085*wet+.913*rain;screen.z=moving}
   effects.update(time,seconds,cover.enclosed)
 }
 return {update,velocity,windVelocity,uniforms:{wxState:u.wxState,...panels?.uniforms},
   get wet(){return wet},get rain(){return rain},get wind(){return wind},
   get sheltered(){return underCover},
   installLens(s){hdr=film.install(s)},
   bind(s,kind){coat(s,kind,u,hdr,cached,panels)},
   panel:panels?.register,
   wipers:hardware&&window.CityWipers?(group,pane)=>{
     blades?.dispose()
     const rig=blades=window.CityWipers(k,group,pane,screen)
     u.wxReach.value=rig.path
     return {dispose(){if(blades===rig)blades=null;rig.dispose()}}
   }:undefined,
   glazing(s,kind){
     if(!glassEnabled||!hdr)return
     if(kind)coatWindow(s,u,kind)
     else coatGlazing(s,u)
   },
   dispose(){blades?.dispose();blades=null;film.dispose();effects.dispose();cover.dispose();panels?.dispose()}
 }
}
// The two cars share their laminated panes. Work on the actual glass in
// undeformed body coordinates so turning the head never moves the beads.
// Arc lengths, drop radii and the drifting tail are all in metres.
const glassGLSL=()=>`
uniform sampler2D wxRelief;
uniform vec4 wxGlass,wxState;
uniform vec2 wxFlow;
uniform vec3 wxSky;
${window.CityWipers?.glsl||'float wxSwept(vec2 p){return .0;}'}
void wxPane(vec3 p,float kind,float inside,vec3 environment,inout vec3 light,inout float opacity){
  bool side=kind>8.14,front=!side&&p.z<-.32;
  vec2 point=side?vec2(p.z,p.y-.87):vec2(p.x,front?1.162*(p.z+1.18):1.08*(1.73-p.z));
  vec2 scale=fwidth(point);
  float pixel=max(.00012,max(scale.x,scale.y));
  if(pixel>.013)return;
  vec2 q=point*(side?32.:37.)+vec2(side?sign(p.x)*83.:.0,front?34.:11.);
  vec4 random=textureLod(wxRelief,(floor(q)+.5)/256.,0.);
  float age=fract(wxState.z*(.179+.201*random.w)+wxFlow.x+random.y);
  float slide=age*age*age;
  vec2 shift=vec2((side?.247*wxGlass.z:.052*(random.z-.5))*slide,-slide*.209);
  vec2 b=(fract(q)-.5-.551*(random.xy-.5)-shift)/(side?32.:37.);
  float r=.00106+.00348*random.w*random.w;
  b.x+=b.y*(side?.51*wxGlass.z:.181*(random.x-.46));
  b.y*=.84-.237*slide;
  float d=length(b);
  float aa=.674*pixel;
  float coverage=1.-smoothstep(r-aa,r+aa,d);
  if(coverage<.005)return;
  float gain=(1.-smoothstep(.0064,.013,pixel))*min(1.,r/pixel);
  gain*=smoothstep(.021,.176,age)*(1.-smoothstep(.92,1.,age));
  gain*=smoothstep(.0,.285,wxGlass.x*wxFlow.y-.481*random.z);
  if(front)gain*=1.-wxSwept(point);
  vec2 disc=b/r;
  vec2 lobe=disc-vec2(-.34,.46);
  float spec=1./(1.+9.7*dot(lobe,lobe));
  float lower=smoothstep(-.36,.851,-disc.y);
  vec3 fill=min(vec3(1.),.347*environment+.743*wxSky)+vec3(.119,.132,.148);
  vec3 bead=fill*(.013+.193*lower+1.79*spec*spec);
  float mask=coverage*gain*mix(.413,.318,inside);
  float alpha=opacity+(1.-opacity)*mask;
  light=mix(light,bead,mask/max(.0001,alpha));
  opacity=alpha;
}
`
function coatGlazing(s,u){
 const marker='#include <opaque_fragment>'
 if(s.uniforms.wxGlass||!s.fragmentShader.includes('float gtKind=')||!s.fragmentShader.includes(marker))return
 Object.assign(s.uniforms,{wxGlass:u.wxGlass,wxFlow:u.wxFlow,wxReach:u.wxReach,
    wxState:u.wxState,wxSky:u.wxSky,wxRelief:u.wxRelief})
 s.fragmentShader=glassGLSL()+s.fragmentShader.replace(marker,`
    if(wxGlass.x*wxFlow.y>.001&&gtKind>7.5&&gtKind<8.42)
      wxPane(gtLocal,gtKind,gtLamp.w,gtAir,outgoingLight,diffuseColor.a);
    ${marker}`)
}
// Window coordinates are part of the glass itself. A moving cable car,
// lift or train therefore carries the same beads around with it. Only
// the nearest panes resolve the drops. All other fragments leave early.
const panes={
 oneworld:'float wxExposure=1.;',
 empire:`float wxRadius=length(paneP.xz);
    float wxOuter=paneP.y>370.?step(5.855,wxRadius):
       max(step(12.81,abs(paneP.x)),step(9.224,abs(paneP.z)));
    float wxExposure=step(315.,paneP.y)*wxOuter;`,
 rock:'float wxExposure=step(231.,cameraPosition.y);',
 tram:'float wxExposure=gl_FrontFacing?.89:.0;',
 bus:'float wxExposure=.814*inBus*step(.3,wxMount.y);',
 train:'float wxExposure=mnState.w*(abs(mnP.x)>1.34||abs(mnP.z)>12.4?.81:.0);',
 summit:`float wxOutside=max(max(abs(airXYZ.x)-20.87,airXYZ.z-18.36),-19.72-airXYZ.z);
    float wxPod=step(13.34,airXYZ.y)*step(10.22,airXYZ.z)*step(airXYZ.z,13.42)*
                step(-10.31,airXYZ.x)*step(airXYZ.x,-2.31);
    float wxExposure=max(step(.0,wxOutside),wxPod)*(1.-step(.41,abs(NAir.y)));`
}
const runoffGLSL=`
uniform vec4 wxGlass,wxState;
uniform sampler2D wxRelief;
uniform vec3 wxSky;
varying vec2 wxMount;
void wxRunoff(float exposure,inout vec3 light,inout float opacity){
  vec2 extent=fwidth(wxMount);
  float pixel=max(.00039,max(extent.x,extent.y));
  if(exposure<.005||pixel>.013)return;
  vec2 q=wxMount*vec2(27.714,31.19);
  vec4 seed=textureLod(wxRelief,(floor(q)+.5)/256.,.0);
  float age=fract(wxState.z*(.123+.147*seed.w)+seed.z);
  vec2 bead=(fract(q)-.5-.564*(seed.xy-.5))/vec2(27.714,31.19);
  bead.y+=.0029*age*age;
  float radius=.00085+.00294*seed.w*seed.w;
  float gain=smoothstep(.01,.18,age)*(1.-smoothstep(.87,1.,age));
  gain*=smoothstep(.0,.264,wxGlass.x-.594*seed.z);
  // A heavier drop travels farther than a bead and clears a fine
  // meandering track. Adjacent tracks have different descent speeds.
  float column=wxMount.x*13.62;
  float speed=.142+.181*fract(floor(column)*.754878);
  vec2 lane=vec2(column,wxMount.y*.664+wxState.z*speed);
  vec4 random=textureLod(wxRelief,(floor(lane)+.5)/256.,.0);
  vec2 flow=(fract(lane)-.5-.52*(random.xy-.5))/vec2(13.62,.664);
  float activeFlow=smoothstep(.16,.38,wxState.y-.655*random.w);
  float trail=.036+.099*random.z;
  float t=clamp(flow.y/trail,.0,1.);
  flow.x+=.0018*sin(wxMount.y*44.43+random.z*3.)+.0022*(random.x-.5)*t;
  float aa=.662*pixel;
  float neck=(1.-smoothstep(.0,.00157+aa,abs(flow.x)))*(1.-t)*step(.0,flow.y)*activeFlow;
  float size=.00271+.00214*random.y;
  flow.y*=.736;
  if(abs(flow.y)<size+aa&&abs(flow.x)<size+aa&&activeFlow>.001){
    bead=flow;radius=size;gain=activeFlow;
  }
  float mask=(1.-smoothstep(radius-aa,radius+aa,length(bead)))*gain*min(1.,radius/pixel);
  float amount=(.353*mask+.109*neck*min(1.,.00182/pixel))*exposure;
  amount*=1.-smoothstep(.005,.013,pixel);
  if(amount<.001)return;
  vec2 disc=clamp(bead/radius,vec2(-1.),vec2(1.));
  vec2 halfRay=disc-vec2(-.245,.41);
  float lobe=1./(1.+9.*dot(halfRay,halfRay));
  vec3 fill=clamp(.287*light+.857*wxSky,vec3(.0),vec3(1.))+vec3(.082,.097,.116);
  vec3 lens=fill*(.018+.312*smoothstep(-.31,.846,-disc.y)+2.15*lobe*lobe);
  float alpha=opacity+(1.-opacity)*amount;
  light=mix(light,lens,amount/max(alpha,.0001));
  opacity=alpha;
}
`
function coatWindow(s,u,kind){
 // The observatory uses a ShaderMaterial with its own per-bay metre UVs.
 const laminate=kind==='oneworld'
 const body=panes[kind],v=laminate?'panel=uv;':'#include <begin_vertex>'
 const f=laminate?'#include <tonemapping_fragment>':'#include <opaque_fragment>'
 if(!body||s.uniforms.wxGlass||!s.vertexShader?.includes(v)||!s.fragmentShader.includes(f))return
 Object.assign(s.uniforms,{wxGlass:u.wxGlass,wxState:u.wxState,wxSky:u.wxSky,wxRelief:u.wxRelief})
 let point=laminate?'panel':'vec2(abs(normal.x)>abs(normal.z)?position.z:position.x,position.y)'
 // The bus shares one glass batch with the dry screen behind its driver.
 if(kind==='bus')point='abs(position.x)<1.19&&abs(position.z+4.062)<.015?vec2(.0):'+point
 s.vertexShader='varying vec2 wxMount;\n'+s.vertexShader.replace(v,`${v}\n wxMount=${point};`)
 s.fragmentShader=runoffGLSL+s.fragmentShader.replace(f,`
    if(wxGlass.x>.001){
      ${body}
      ${laminate?'vec3 outgoingLight=gl_FragColor.rgb; vec4 diffuseColor=gl_FragColor;':''}
      wxRunoff(wxExposure,outgoingLight,diffuseColor.a);
      ${laminate?'gl_FragColor=vec4(outgoingLight,diffuseColor.a);':''}
    }
    ${f}`)
}
// Store the trailing axle of the player vehicle in a short, world-space
// polyline. Rain refills each section by age. A reverse or a teleport
// starts a new path so nothing can bridge two unrelated pieces of road.
const knots=7
function wheelPath(k,u){
 const path=[],birth=new Float64Array(knots),gain=new Float32Array(knots)
 for(let i=0;i<knots;i++){
   const point=new k.T.Vector4(0,0,0,0)
   path.push(point);u['wxAxle'+i]={value:point}
 }
 let count=0,sign=0
 function clear(){
   for(let i=0;i<count;i++)path[i].set(0,0,0,0)
   count=0
 }
 function update(time){
   const c=k.playerCar
   if(!c?.active||c.parked){if(count)clear();return}
   const speed=abs(c.speed)
   if(speed>1.7){
     const dir=c.speed>0?1:-1
     const x=c.x-dir*c.fx*1.46,z=c.z-dir*c.fz*1.46
     if(count&&(sign!==dir||time<birth[0]||time-birth[0]>.23||
         (path[0].x-x)**2+(path[0].y-z)**2>16))clear()
     sign=dir
     const slot=path[1]
     const ds=(slot.x-x)**2+(slot.y-z)**2
     if(count===1||count>1&&(ds>.97||ds>.079&&time-birth[1]>.139)){
       count=min(knots,count+1)
       for(let i=count-1;i>0;i--){
         path[i].copy(path[i-1]);birth[i]=birth[i-1];gain[i]=gain[i-1]
       }
     }
     count=max(count,1)
     path[0].set(x,z,0,c.y??0)
     birth[0]=time;gain[0]=unit((speed-1.7)/6.4)
   }
   if(!count)return
   const refill=.71+.43*u.wxState.value.y
   if((time-birth[0])*refill>=1||time<birth[0]){clear();return}
   for(let i=0;i<count;i++){
     const a=path[i],dt=unit((time-birth[i])*refill)
     a.z=gain[i]*(1.-dt)*(1.-dt*dt)*(i===knots-1?0:1)
     if(i){
       const b=path[i-1],distance=Math.hypot(a.x-b.x,a.y-b.y)
       a.w=distance>.015?1/distance:0
     }
   }
 }
 return {update,clear}
}
const wheelGLSL=`
uniform vec4 wxAxle0,wxAxle1,wxAxle2,wxAxle3,wxAxle4,wxAxle5,wxAxle6;
float wxGroove(vec2 p,vec4 a,vec4 b){
  vec2 axis=(b.xy-a.xy)*b.w;
  float t=clamp(dot(p-a.xy,axis)*b.w,.0,1.);
  vec2 q=p-mix(a.xy,b.xy,t);
  // Squared distance to the nearer of the two contact patches, at
  // 0.829 m either side of the longitudinal centre line.
  float across=abs(q.x*axis.y-q.y*axis.x);
  float d2=dot(q,q)+.687241-1.658*across;
  return mix(a.z,b.z,t)*(1.-smoothstep(.0036,.0231,d2));
}
float wxWake(vec3 p){
  if(wxAxle0.z<=.001||abs(p.y-wxAxle0.w)>1.46)return .0;
  vec2 d=p.xz-wxAxle0.xy;
  if(dot(d,d)>108.)return .0;
  float a=wxGroove(p.xz,wxAxle0,wxAxle1);
  a=max(a,wxGroove(p.xz,wxAxle1,wxAxle2));
  a=max(a,wxGroove(p.xz,wxAxle2,wxAxle3));
  a=max(a,wxGroove(p.xz,wxAxle3,wxAxle4));
  a=max(a,wxGroove(p.xz,wxAxle4,wxAxle5));
  return max(a,wxGroove(p.xz,wxAxle5,wxAxle6));
}
`
// The city sky map is a roof survey. A subway, a bridge deck and a
// sunken transverse each need a second height at the same horizontal
// coordinate. Cache 64 metres of local deck elevations around the eye.
// Red zero leaves the survey intact. A nonzero value stores a height
// relative to the grid origin in half metres, including an open cutting.
const deckGLSL=`
uniform sampler2D wxDeck;
uniform vec4 wxGridLocal;
float wxLid(vec3 p){
  if(wxGridLocal.z==0.)return -1.;
  vec2 f=p.xz-wxGridLocal.xy;
  if(min(f.x,f.y)<0.||max(f.x,f.y)>=64.)return -1.;
  float height=texelFetch(wxDeck,ivec2(floor(p.xz))&ivec2(63),0).r;
  if(height==0.)return -1.;
  // A half-metre height sample plus the slope across a metre-wide
  // cell must not classify the upper path as beneath its own deck.
  return step(p.y+.386,wxGridLocal.w+127.5*height);
}
`
function shelter(k,u){
 const {T,eye}=k
 const grid=new T.Vector4(0,0,0,0),levels=new Uint8Array(64*64)
 const map=new T.DataTexture(levels,64,64,T.RedFormat)
 map.name='Rain · overpasses';map.needsUpdate=true
 // A cabin and a storefront can use the same oriented exclusion box.
 // Keep the street wet right up to the window or the open door.
 const axis=new T.Vector4(),body=new T.Vector4(0,0,0,0),lights=new T.Vector3()
 const tail=new T.Vector4(0,0,0,0)
 Object.assign(u,{wxDeck:{value:map},wxGridLocal:{value:grid},
                  wxTail:{value:tail},wxTailHalf:{value:0},
                  wxCabAxis:{value:axis},wxBody:{value:body},wxVehicle:{value:lights}})
 let enclosed=false,places=null,bridges=[],towers=[],active=[],cut=false,elevated=false
 let waterfront=null,pier=null,concourse=false,landing=false
 const surveyed=new WeakSet()
 let cx=Infinity,cz=Infinity,cy=Infinity
 // Conservative half widths in each model's local frame, including
 // the fanned approaches. Each crossing supplies its own top profile.
 const spans={brooklyn:13.05,williamsburg:18,queensboro:15.25,highbridge:11.4,
   henryHudson:79,broadwayBridge:19,marbleHillEl:24,inwoodEl:81,hamilton:19.9,washingtonBridge:12.9,
   georgeWashington:18.15,manhattanBridge:47,highline:369}
 const rooms=[]
 let doorCount=-1,lotCount=-1
 function remember(x,z,a,w,d,h=4.65){
   if(!(w>0&&d>2&&Number.isFinite(x+z+a)))return
   const s=sin(a),c=cos(a)
   rooms.push({x,z,s,c,w,d,h,reach:d+w*.5+1})
 }
 function room(x,z,y){
   const door=k.portals?.site?.(x,z),p=door?.p
   if(p&&door.v<.49&&y>p.y-.32&&y<p.y+p.h){
     // The origin of a surveyed shop is at the entry. Some authored
     // facades have an offset door and asymmetric room boundaries.
     const lo=p.manual?p.lo??p.left-(p.u??0):NaN,hi=p.manual?p.hi??p.right-(p.u??0):NaN
     const off=lo<0&&hi>0&&Number.isFinite(hi-lo)
     const center=off?(lo+hi)*.5:0,width=off?hi-lo:p.w
     axis.set(p.x+p.c*center-p.s*p.depth*.5,p.z-p.s*center-p.c*p.depth*.5,p.s,p.c)
     body.set(width*.5+.075,p.depth*.5+.055,p.y+p.h+.16,p.y-.32)
     return door.v<-.047
   }
   if(!k.district?.visible)return false
   // The original Greene Street and Broadway blocks use a flat local
   // grade and a separate registry. A room may load with its street.
   const lots=window.SohoRooms,base=k.sohoGrade||0
   if(y<base-4.8)return false
   if(doorCount!==k.rooms?.length||lotCount!==lots?.size){
     doorCount=k.rooms?.length;lotCount=lots?.size;rooms.length=0
     if(lots?.values)for(const q of new Set(lots.values()))remember(q.x,q.z,q.a,q.w,q.d,q.h)
     for(const q of k.rooms||[]){
       const b=q.b
       remember(b.x,b.z,b.ry,b.w,q.d,4.65)
     }
   }
   for(const q of rooms){
     const a=x-q.x,b=z-q.z
     if(abs(a)>q.reach||abs(b)>q.reach||y>base+q.h)continue
     const v=q.s*a+q.c*b
     if(v>.49||v< -q.d||abs(q.c*a-q.s*b)>q.w*.5)continue
     axis.set(q.x-q.s*q.d*.5,q.z-q.c*q.d*.5,q.s,q.c)
     body.set(q.w*.5+.075,q.d*.5+.055,base+q.h+.16,base-4.8)
     return v<-.047
   }
   return false
 }
 function deck(x,z){
   if(landing){
     const lid=window.CityEastLandings.covered(x,z)
     if(Number.isFinite(lid))return lid
   }
   if(concourse){
     // Pier 40's passage runs under a garage. Its far end opens into
     // an uncovered court in the middle of the same surveyed building.
     const u=pier.U(x,z),v=pier.V(x,z)
     if(u> -2.57&&u<54.58&&abs(v-7.04)<4.13)return 7.058
     if(u>=54&&u<186&&v>=-47&&v<62)return pier.deck(u,v)-.28
   }
   if(cut){
     const q=window.CityTransverse.locate(x,z)
     if(q?.seg.cut)return q.y+(q.seg.deck?4.57:-.36)
   }
   for(let i=0;i<active.length;i++){
     const o=active[i],{b,c,s,p,name}=o
     const a=x-b.x,d=z-b.z,u=a*c-d*s,v=a*s+d*c
     if(p.rainRoof){
       const lid=p.rainRoof(u,v)
       if(Number.isFinite(lid))return lid+o.Y
       continue
     }
     if(abs(u)>spans[name]||abs(v)>b.depth*.5)continue
     let h
     if(name==='brooklyn'){
       if(abs(u)<6.55)h=p.walk(u,v,99)
       if(!Number.isFinite(h)&&v<=875)h=p.road(917-v)
     }else h=p.rainDeck?.(u,v)
     if(Number.isFinite(h))return h+o.Y
   }
   return null
 }
 function refresh(){
   const sites=k.world?.water?.piers?.sites
   if(sites!==waterfront){
     waterfront=sites;pier=sites?.find(p=>p.id===40)
     cx=Infinity;grid.z=0
   }
   const marks=k.world?.marks?.places
   if(places!==marks){
     places=marks;bridges=(marks||[]).filter(o=>spans[o.name])
     towers=(marks||[]).filter(o=>o.p?.rainRoof)
     cx=Infinity;grid.z=0
   }
   // An observation terrace and the street below it must not use the
   // same roof. At tower height, follow upper setbacks explicitly.
   if(elevated!==(eye.y>189)){
     elevated=eye.y>189;cx=Infinity;grid.z=0
   }
   // Bridge ends are fitted to the terrain on their first streamed
   // build. Discard provisional heights even if the viewer stood still.
   for(const o of active)if(o.group&&!surveyed.has(o)){
     surveyed.add(o);cx=Infinity;grid.z=0
   }
   if(abs(eye.x-cx)<6&&abs(eye.z-cz)<6&&abs(eye.y-cy)<14)return
   cx=Math.floor(eye.x);cz=Math.floor(eye.z)
   active.length=0
   for(const o of elevated?towers:bridges){
     const a=cx-o.b.x,d=cz-o.b.z
     const u=a*o.c-d*o.s,v=a*o.s+d*o.c
     if(elevated?Number.isFinite(o.p.rainRoof(u,v)):abs(u)<spans[o.name]+46&&abs(v)<o.b.depth*.5+46){
       active.push(o)
       if(o.group)surveyed.add(o)
     }
   }
   cut=!elevated&&!!window.CityTransverse?.locate&&cx> -1512&&cx< -538&&cz> -7432&&cz< -6668
   concourse=!!pier&&!elevated&&abs(cx-pier.X)<333&&abs(cz-pier.Z)<333&&
     abs(pier.U(cx,cz)-92)<143&&abs(pier.V(cx,cz)-7)<103
   // Keep one full rain grid around the largest of the ferry canopies.
   // The open gangway and uncovered ends of each berth still take rain.
   landing=!elevated&&!!window.CityEastLandings?.piers?.some(
     p=>abs(cx-p.stop.x)<74&&abs(cz-p.stop.z)<74)
   if(!active.length&&!cut&&!concourse&&!landing){grid.z=0;cy=Math.floor(eye.y);return}
   // A toroidal cache. Crossing another six metres refreshes only the
   // strip just entered. The common strip keeps its exact world samples.
   const keep=grid.z>0&&abs(eye.y-cy)<14
   if(!keep)cy=Math.floor(eye.y)
   for(let z=cz-32;z<cz+32;z++)for(let x=cx-32;x<cx+32;x++){
     if(keep&&x>=grid.x&&z>=grid.y&&x<grid.x+64&&z<grid.y+64)continue
     const h=deck(x+.5,z+.5)
     levels[(x&63)+((z&63)<<6)]=h===null?0:max(1,min(255,Math.round(2*(h-cy+35))))
   }
   grid.set(cx-32,cz-32,1,cy-35);map.needsUpdate=true
 }
 function update(){
   refresh()
   const {x,z,y}=eye,h=deck(x,z),ground=k.height?.(x,z)||0
   const below=h===null&&y<ground-.52
   const car=k.playerCar,bus=k.rider
   let range=.65,inside=false
   body.x=0
   u.wxTailHalf.value=0
   lights.set(0,0,0)
   if(bus){
     const front=Number.isFinite(bus.bus?.head?.x)?bus.bus.head:bus,rear=bus.bus?.rear
     axis.set(front.x,front.z,front.dx,front.dz)
     body.set(1.34,6.23,y+2.07,y-2.24)
     if(Number.isFinite(rear?.x)){
       // Keep the two modules aligned to the same hinge as CityBuses.
       // The hinge is 4.45 m aft of the front origin and 1.68 m ahead
       // of the trailer origin. Both roofs overlap the moving bellows.
       const half=(6.23+4.45+.8)*.5,back=(6.23+1.68+.8)*.5
       axis.x+=(6.23-half)*front.dx;axis.y+=(6.23-half)*front.dz
       tail.set(rear.x-(6.23-back)*rear.dx,rear.z-(6.23-back)*rear.dz,rear.dx,rear.dz)
       const a=k.height?.(axis.x,axis.y)??ground,b=k.height?.(tail.x,tail.y)??ground
       body.set(1.34,half,max(body.z,max(a,b)+3.35),min(body.w,min(a,b)-.35))
       u.wxTailHalf.value=back
     }
   }else if(car?.active&&!car.parked){
     axis.set(car.x,car.z,car.fx,car.fz)
     body.set(1.003,2.32,(car.y??ground)+1.51,(car.y??ground)-.07)
     lights.set(+!!car.headlights,(car.headlights?.37:0)+(car.brake||0)*.81,+!!car.reverse)
     if(car.cockpit)range=1.16
   }else if(k.tram?.riding){
     // The cable car rolls a fraction of a degree below its carriage.
     // Leave clearance for that sway and for a wind streak at a window.
     const cab=k.tram.rainCabin
     if(cab){
       const p=cab.position,a=cab.rotation.y
       axis.set(p.x,p.z,sin(a),cos(a));body.set(2.174,4.983,p.y+3.42,p.y-.21)
     }else range=6.19
   }else if(k.railRide?.riding){
     const cab=k.railRide.rainCabin
     if(cab){
       axis.set(cab.x,cab.z,cab.s,cab.c);body.set(1.665,12.892,cab.y+2.91,cab.y-.31)
       // The platform and the cut under Park Avenue are enclosed. Match
       // the moving train's transition between its tunnel and viaduct.
       range+=36*(1-k.railRide.rainExposure)
     }else range=14
   }else if(!k.flying)inside=room(x,z,y)
   // A building or tram stop below a bridge can own this same footprint.
   // Above the surveyed slab its indoor flag no longer describes us.
   const covered=h!==null&&y<h-.22
   enclosed=!inside&&!k.flying&&(h===null||!elevated&&covered)&&(below||!!k.world?.marks?.roofed?.(x,z)||
      !!(k.district?.visible&&window.SohoRooms?.pilot?.(x,z,y-(k.sohoGrade||0))?.valid))
   if(enclosed)range=max(range,below?23:8)
   u.wxShelter.value=range
   return inside||enclosed||covered||!!(bus||car?.cockpit||k.tram?.riding||k.railRide?.riding)
 }
 function carRoof(car){
   if(!grid.z||!Number.isFinite(car.y))return false
   const h=deck(car.x+.75*car.fx,car.z+.75*car.fz)
   return h!==null&&h>car.y+1.48
 }
 return {update,carRoof,get enclosed(){return enclosed},dispose(){map.dispose()}}
}
// Resolve only tagged surfaces. All coordinates in the noise field and
// drop wavelets use world metres, so rain hitting the ground stays put
// while the camera moves. The depth march reads this frame's ungraded
// radiance, before the lens applies occlusion, bloom and its tone curve.
const wetLens=`
uniform vec4 wxState;
uniform vec3 wxSky;
uniform sampler2D wxRelief;
${deckGLSL}
${wheelGLSL}

// A ray travels upward from a wet surface. Use the measured separation
// from geometry to advance, bound the step over thin roadside objects,
// then refine a crossing. A discontinuity can hide a real hit behind a
// vehicle. Fall back gracefully instead of projecting that vehicle up
// the entire street.
vec4 wxTrace(vec3 p,vec3 ray,float width){
  if(ray.z>=-.056)return vec4(0.);
  float t=.14+min(.93,-p.z*.038);
  float lo=0.,hi=0.,residue=0.;
  vec2 q=vec2(0.);
  for(int i=0;i<9;i++){
    vec3 v=p+ray*t;
    q=.5-.5*v.xy/(lens*v.z);
    if(max(abs(q.x-.5),abs(q.y-.5))>=.499)return vec4(0.);
    float gap=depthAt(q)+v.z;
    if(gap<=.0){hi=t;residue=-gap;break;}
    lo=t;
    t+=clamp(gap/max(.28,-ray.z),.13+.14*t,.61+1.28*t);
    if(t>173.)break;
  }
  if(hi<=.0)return vec4(0.);
  for(int i=0;i<3;i++){
    float mid=.5*(lo+hi);
    vec3 v=p+ray*mid;
    vec2 uv=.5-.5*v.xy/(lens*v.z);
    float delta=depthAt(uv)+v.z;
    if(delta>.0)lo=mid;
    else{hi=mid;q=uv;residue=-delta;}
  }
  float d=-p.z-ray.z*hi;
  float edge=max(abs(q.x-.5),abs(q.y-.5));
  float mask=(1.-smoothstep(.426,.499,edge))*smoothstep(.08,.47,hi);
  mask*=1.-smoothstep(.078+.023*d,.29+.083*d,residue);
  vec4 sample0=textureLod(source,q,0.);
  // Ground and bodies of water cannot be their own reflected scene.
  if(mask<.008||sample0.a>1.05)return vec4(0.);
  // A rough coating spreads the reflection along the slope of the ray.
  // Let the angle of the camera set the axis even on a cambered turn.
  vec2 along=ray.xy*(-p.z)+p.xy*ray.z;
  along*=inversesqrt(max(.00001,dot(along,along)));
  vec2 uv=along*width*min(1.,hi/d)*.165/lens;
  vec4 up=textureLod(source,q+uv,0.),down=textureLod(source,q-uv,0.);
  vec2 w=vec2(.325)*(1.-step(vec2(1.05),vec2(up.a,down.a)));
  vec3 col=(sample0.rgb+w.x*up.rgb+w.y*down.rgb)/(1.+w.x+w.y);
  return vec4(clamp(col,vec3(0.),vec3(4.75)),mask);
}

// Distinguish open sky and the shadow of the opposite masonry on a
// missed ray. The terrain and skyline already share this height field.
vec3 wxMiss(vec3 p,vec3 r,float rough){
  float open=.73;
  #ifdef SKY_ACCESS
    vec2 a=(p.xz-roofGrid.xy)*roofGrid.zw,b=r.xz*roofGrid.zw;
    vec3 roof=vec3(textureLod(roofMap,a+7.*b,.34).r,
                   textureLod(roofMap,a+19.*b,.90).r,
                   textureLod(roofMap,a+48.*b,1.36).r);
    vec3 delta=600.*roof*roof-vec3(p.y)-r.y*vec3(7.,19.,48.);
    open=1.-smoothstep(1.55,8.9,max(delta.x,max(delta.y,delta.z)));
  #endif
  if(wxGridLocal.z>.0&&max(wxLid(p+r*3.),wxLid(p+r*8.))>.5)open=.0;
  vec3 face=wxSky*vec3(.117,.105,.096)+vec3(.0045,.0037,.003);
  vec3 sky=wxSky*(.74+.16*r.y);
  #ifdef NY_DYNAMIC_SKY
    float alignment=clamp(dot(r,nySolar),0.,1.);
    sky=mix(nyAir(r,alignment),nyStormTint,nyCloud*nyCloud*smoothstep(.0,.29,r.y));
    // A break in the clouds can reveal the sun while the pavement is
    // still wet. Let the live shadow map interrupt that narrow glint.
    if(nyDirect>.047&&alignment>.918&&open>.01){
      float sunlit=nyDirect;
      #if defined(ACTOR_SUN) && defined(LONG_SHADOWS)
        vec3 at=(liveShadow*vec4(p+vec3(0.,.056,0.),1.)).xyz;
        if(useMovingSun>.001&&max(abs(at.x-.5),abs(at.y-.5))<.492){
          ivec2 ij=ivec2(at.xy*vec2(textureSize(groundLight,0)));
          sunlit*=1.-buildingShade(ij,at.z);
        }
      #endif
      float spread=.00084+.29*rough*rough;
      float shine=spread/(spread+1.-alignment);
      vec3 warmth=mix(vec3(1.,.89,.68),vec3(1.,.464,.16),nyDusk);
      sky+=warmth*sunlit*shine*shine*min(9.,.024/spread);
    }
  #endif
  return mix(face,sky,open);
}

// Randomized impact centres remain inside their half-metre cells even
// at maximum radius. A crest and its following trough bend a single
// reflected ray. The momentary central flash is a drop hitting the film.
vec3 wxDrops(vec2 metres,float pixel){
  vec2 q=metres*2.05;
  vec4 vary=textureLod(wxRelief,(floor(q)+.5)/256.,0.);
  // Advance to a fresh impact position only after the old ripple fades.
  // Each cell has its own clock so the whole street never resets together.
  float cycle=wxState.z*(1.41+.773*vary.w)+vary.z;
  vec3 next=fract(vary.xyz+floor(cycle)*vec3(.56984,.75488,.61803));
  vec2 v=(fract(q)-.5-.442*(next.xy-.5))/2.05;
  float d=length(v);
  float age=fract(cycle);
  float activeDrop=smoothstep(.0,.085,wxState.y-.91*next.z);
  float size=.005+.119*age;
  float x=(d-size)/(.0064+pixel*.45);
  float amplitude=(1.-smoothstep(.09,.994,age))*activeDrop;
  float wave=x*exp(-x*x*.557)-.41*(x+2.7)*exp(-.64*(x+2.7)*(x+2.7));
  float spark=(1.-smoothstep(.005,.019+pixel,d))*(1.-smoothstep(.01,.17,age));
  return vec3(v*(wave/max(.0005,d)),spark)*amplitude;
}

vec3 wxPavement(vec3 base,vec3 p,vec3 n,float tag){
  float dist=length(p);
  if(dist>182.)return base;
  vec3 g=mat3(cameraModel)*n;
  vec3 I=mat3(cameraModel)*(p/max(.01,dist));
  float face=-dot(g,I);
  if(g.y<.79||face<.002)return base;
  vec3 world=cameraModel[3].xyz+I*dist;
  bool underDeck=wxLid(world)>.5;
  float film=wxState.x*smoothstep(.01,.076,tag-1.)*(1.-smoothstep(88.,182.,dist));
  float hard=clamp((tag-1.064)/.909,.0,1.);
  float pixel=max(.00032,-2.*p.z*px.y*lens.y);
  float footprint=pixel/max(.066,face);
  float lod=log2(max(.0001,footprint));
  // Blend four scales of shallow depressions, aggregate and grit. Warp
  // the middle octave by the first to avoid rectangular puddle edges.
  vec2 place=world.xz;
  vec4 basin=textureLod(wxRelief,place*vec2(.00163,.00114),max(.0,lod-1.25));
  vec2 turn=mat2(.792,.611,-.611,.792)*place;
  vec4 medium=textureLod(wxRelief,(turn*1.49+basin.xy*1.12)/256.,max(.0,lod+.57));
  vec4 stone=textureLod(wxRelief,(place*11.13+medium.zw)/256.,max(.0,lod+3.14));
  vec4 grit=textureLod(wxRelief,(turn*53.79)/256.,max(.0,lod+5.04));
  float depression=.437*basin.x+.311*medium.z+.176*stone.g+.076*grit.r;
  float level=depression+.163*(hard-.748)+.099*(wxState.x-1.);
  float pool=smoothstep(.545,.618,level)*(1.-smoothstep(.021,.095,length(g.xz)));
  if(underDeck){pool*=.28;film*=.51;}
  float wake=wxWake(world)*(.71+.34*stone.r+.12*grit.g)*(1.-smoothstep(.043,.165,footprint));
  pool*=1.-.83*wake;
  float water=film*(.21+.55*hard+.24*pool)*(1.-.56*wake);
  float rough=mix(.164+.046*(1.-hard),.043,pool);
  vec2 scratches=.34*(medium.yw-.5)+.59*(stone.rb-.5)+.63*(grit.ag-.5);
  vec2 tilt=clamp(g.xz,vec2(-.095),vec2(.095))*(.91-.87*pool);
  tilt+=scratches*rough*.432;
  float spark=.0;
  if(!underDeck&&wxState.y>.005&&footprint<.079){
    vec3 drop=wxDrops(place,footprint)*(1.-smoothstep(.023,.079,footprint));
    tilt+=drop.xy*(.018+.054*pool);
    spark=drop.z;
  }
  vec3 N=normalize(vec3(tilt.x,1.,tilt.y));
  vec3 R=reflect(I,N);
  R.y=max(R.y,.005);
  R=normalize(R);
  vec4 hit=wxTrace(p,R*mat3(cameraModel),rough);
  vec3 scene=hit.rgb;
  if(hit.a<.999)scene=mix(wxMiss(world,R,rough),scene,hit.a);
  float grazing=1.-clamp(-dot(I,N),0.,1.);
  float rim=grazing*grazing;
  float spec=.054+.027*pool+(.377+.31*pool)*rim*rim*grazing;
  float filmTexture=clamp(.86+.22*grit.g+.27*(stone.b-.5)+.28*(medium.x-.5),.48,1.19);
  float coating=water*mix(filmTexture,1.,pool);
  vec3 direct=vec3(.0);
  #ifdef CITY_NIGHT
    direct=nightReflection(world,R,rough);
  #endif
  vec3 result=base*(1.-.207*water*pool+.124*film*wake);
  result=mix(result,scene,min(.72,spec*coating));
  result+=coating*(.114+.131*pool+.143*rim)*direct;
  result+=spark*film*(.194*wxSky+vec3(.022)+.146*scene+.047*direct);
  return result;
}
`

function reflection(k,u){
 const {T}=k
 let texture
 function install(s){
   const marker='if(wet>2.)c=waterMirror(c,p,wet);'
   if(!s.fragmentShader.includes(marker))return false
   if(s.uniforms.wxRelief)return true
   if(!texture){
     const values=new Uint8Array(256*256*4)
     const random=k.rng(420173)
     for(let j=0;j<values.length;j++)values[j]=random()*256
     texture=new T.DataTexture(values,256,256,T.RGBAFormat)
     texture.name='Rain · pavement relief'
     texture.wrapS=texture.wrapT=T.RepeatWrapping
     texture.magFilter=T.LinearFilter
     texture.minFilter=T.LinearMipmapLinearFilter
     texture.generateMipmaps=texture.needsUpdate=true
   }
   u.wxRelief.value=texture
   for(let i=0;i<knots;i++)s.uniforms['wxAxle'+i]=u['wxAxle'+i]
   Object.assign(s.uniforms,{wxState:u.wxState,wxSky:u.wxSky,wxRelief:u.wxRelief,
                             wxDeck:u.wxDeck,wxGridLocal:u.wxGridLocal})
   s.fragmentShader=s.fragmentShader.replace('vec3 waterMirror(',wetLens+'\n vec3 waterMirror(')
     .replace(marker,marker+'\n  else if(wet>1.055&&wxState.x>.0001)c=wxPavement(c,p,n,wet);')
   return true
 }
 return {install,dispose(){texture?.dispose()}}
}
const rainVertex=`
#include <common>
#include <logdepthbuf_pars_vertex>
uniform vec4 wxState;
uniform vec2 wxWind;
uniform vec3 wxSky;
uniform float wxHeight;
uniform vec4 wxCabAxis,wxBody,wxTail;
uniform float wxTailHalf;
uniform vec3 wxVehicle;
uniform vec3 wxSpeed;
varying vec2 wxUV;
varying vec4 wxLight;
vec3 scatter(vec3 world){
  vec3 sky=wxSky*.94+mix(vec3(.119,.155,.191),vec3(.036,.055,.097),wxState.w);
  #ifdef CITY_NIGHT
    if(wxState.w>.001||nxRetail.y>.001)sky+=1.56*nightAir(world);
  #endif
  // Beads brighten only while crossing the moving cones. A low red
  // lobe behind the vehicle follows the stop lamps, including braking
  // in daylight. The headlamps pick up airborne streaks farther away.
  if(dot(wxVehicle,wxVehicle)>.001){
    vec2 delta=world.xz-wxCabAxis.xy;
    float ahead=dot(delta,wxCabAxis.zw);
    float side=abs(dot(delta,vec2(wxCabAxis.w,-wxCabAxis.z)))-.69;
    float h=world.y-wxBody.w-.745;
    if(ahead>1.88&&wxVehicle.x>.0){
      float d=ahead-1.88;
      vec2 f=vec2(side,h+.027*d)/vec2(.248+.212*d,.136+.124*d);
      float lamp=(1.-smoothstep(.26,2.45,dot(f,f)))/(1.+d*d*.024);
      sky+=vec3(.575,.612,.66)*lamp;
    }else if(ahead< -1.77){
      float d=-1.77-ahead;
      float lamp=1./(1.+d*d*.39+side*side*4.87+h*h*2.43);
      sky+=lamp*(wxVehicle.y*vec3(.625,.036,.017)+wxVehicle.z*vec3(.18,.181,.19));
    }
  }
  return min(sky,vec3(2.5));
}
#ifdef WX_SPRAY
 attribute vec4 wxFrom,wxLaunch;
 varying vec3 wxMist;
#else
 attribute vec4 wxSeed;
 uniform vec2 wxDrift;
 uniform float wxShelter;
 ${deckGLSL}
 #ifdef WX_ROOFS
  uniform sampler2D wxRoofs;
  uniform vec4 wxGrid;
  bool covered(vec3 p){
    vec2 uv=(p.xz-wxGrid.xy)*wxGrid.zw;
    if(min(uv.x,uv.y)<.0||max(uv.x,uv.y)>=1.)return false;
    ivec2 at=ivec2(uv*vec2(textureSize(wxRoofs,0)));
    float d=texelFetch(wxRoofs,at,0).r;
    return d*d*600.>p.y+.21;
  }
 #endif
#endif
void main(){
  // Clip dead instances and drops screened by a roof before doing any
  // light lookup. The hardware depth test also clips against fine detail.
  gl_Position=vec4(2.,2.,2.,1.);
  wxLight=vec4(0.);
  wxUV=position.xy;
  #ifdef WX_SPRAY
    wxMist=vec3(.0);
    float age=wxState.z-wxFrom.w;
    float span=min(.82,wxLaunch.y*.204);
    if(age<.0||age>=span)return;
    float phase=age/span;
    float mist=step(.58,wxLaunch.w);
    vec3 origin=wxFrom.xyz+wxLaunch.xyz*age;
    origin.y-=4.905*age*age;
    origin.xz+=wxWind*age*age*(.18+.38*mist);
    vec3 view=(viewMatrix*vec4(origin,1.)).xyz;
    if(view.z>-.37)return;
    float pixel=-2.*view.z/(projectionMatrix[1][1]*wxHeight);
    float size=mix(.004+.007*wxLaunch.w,.038+age*(.343+.143*wxLaunch.y),mist);
    float alpha=wxState.x*(1.-smoothstep(.142,1.,phase))*min(1.,size/pixel);
    vec3 lit=scatter(origin)*vec3(.763,.814,.721)+vec3(.021,.024,.031);
    wxLight=vec4(lit,alpha*mix(.443,.097,mist));
    // Stretch along the projected relative velocity. At the apex the
    // beads are nearly round. Falling beads and faster wheels fan out.
    vec3 v=mat3(viewMatrix)*(wxLaunch.xyz-wxSpeed-vec3(0.,9.81*age,0.));
    vec2 slope=v.xy-v.z*view.xy/view.z;
    float speed=length(slope);
    vec2 along=speed>.0001?slope/speed:vec2(0.,1.);
    float width=max(.974*pixel,size);
    float extent=width*(1.+.46*mist)+min(.047,.0043*speed);
    view.xy+=vec2(-along.y,along.x)*position.x*width+along*position.y*extent;
    wxMist=vec3(fract(vec2(196.81,87.43)*wxLaunch.w)+vec2(.017,-.056)*age,mist);
  #else
    // A near and a far lattice overlap with soft borders. Moving the eye
    // changes which periodic copy is visible, never the drop's trajectory.
    float nearField=step(.611,fract(wxSeed.w*29.713));
    vec3 volume=mix(vec3(47.,34.,47.),vec3(14.,11.,14.),nearField);
    float scale=fract(wxSeed.w*51.259);
    float speed=6.35+3.27*scale;
    float drag=.87+.24*wxSeed.w;
    vec3 track=vec3(wxDrift.x*drag,-speed*wxState.z,wxDrift.y*drag);
    vec3 rel=mod(wxSeed.xyz*volume+track-cameraPosition,volume)-.5*volume;
    vec3 view=mat3(viewMatrix)*rel;
    if(view.z>-.23)return;
    float range=length(rel);
    vec3 border=abs(rel)*2./volume;
    float gate=1.-smoothstep(.66,1.,max(max(border.x,border.y),border.z));
    gate*=smoothstep(wxShelter,wxShelter+1.14,range);
    gate*=mix(smoothstep(2.22,6.4,range),1.,nearField);
    if(gate<=.001)return;
    vec3 origin=cameraPosition+rel;
    if(wxBody.x>.0&&origin.y<wxBody.z&&origin.y>wxBody.w){
      vec2 dd=origin.xz-wxCabAxis.xy;
      if(abs(dot(dd,wxCabAxis.zw))<wxBody.y&&
         abs(dot(dd,vec2(wxCabAxis.w,-wxCabAxis.z)))<wxBody.x)return;
      if(wxTailHalf>.0){
        vec2 back=origin.xz-wxTail.xy;
        if(abs(dot(back,wxTail.zw))<wxTailHalf&&
           abs(dot(back,vec2(wxTail.w,-wxTail.z)))<wxBody.x)return;
      }
    }
    float localDeck=wxLid(origin);
    if(localDeck>.5)return;
    #ifdef WX_ROOFS
      if(localDeck<.0&&covered(origin))return;
    #endif
    float radius=.00102+.00166*scale;
    float pixel=-2.*view.z/(projectionMatrix[1][1]*wxHeight);
    float width=max(.93*pixel,radius);
    // Keep a little coverage when a subpixel drop crosses a bright
    // shopfront. It will still be attenuated by temporal reconstruction.
    float alpha=gate*mix(.258,.516,scale)*max(.218,min(1.,1.58*radius/width));
    #ifdef WX_ECO
      alpha*=1.31;
    #endif
    alpha*=smoothstep(.0,.28,wxState.y);
    wxLight=vec4(scatter(origin),alpha);
    // Expose each drop for about 15 ms. Camera translation changes the
    // apparent slope while accelerating, riding or flying through rain.
    vec3 fall=vec3(wxWind.x*drag,-speed,wxWind.y*drag)-wxSpeed;
    vec3 trail=mat3(viewMatrix)*fall*(.012+.007*wxSeed.w);
    vec2 axis=trail.xy*(-view.z)+trail.z*view.xy;
    axis*=inversesqrt(max(.000001,dot(axis,axis)));
    view-=trail*(.5+.5*position.y);
    view.xy+=vec2(-axis.y,axis.x)*position.x*width;
  #endif
  gl_Position=projectionMatrix*vec4(view,1.);
  #include <logdepthbuf_vertex>
}
`
const rainFragment=`
#include <common>
#include <logdepthbuf_pars_fragment>
varying vec2 wxUV;
varying vec4 wxLight;
#ifdef WX_SPRAY
  uniform sampler2D wxRelief;
  varying vec3 wxMist;
#endif
void main(){
  #include <logdepthbuf_fragment>
  #ifdef WX_SPRAY
    float falloff=max(0.,1.-dot(wxUV,wxUV));
    float alpha=falloff*(.68+.32*falloff);
    #ifdef WX_DETAIL
      if(wxMist.z>.5){
        vec4 grain=textureLod(wxRelief,wxMist.xy+wxUV*vec2(.042,.068),.0);
        alpha*=smoothstep(.20,.766,.63*grain.r+.37*grain.g)*1.12+.314;
      }
    #endif
  #else
    float width=1.-smoothstep(.06,.99,abs(wxUV.x));
    float ends=1.-smoothstep(.76,1.,abs(wxUV.y));
    float alpha=width*ends*(.81-.19*wxUV.y);
  #endif
  gl_FragColor=vec4(wxLight.rgb,wxLight.a*alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`
function particles(k,u,group,spray){
 const {T}=k,g=new T.InstancedBufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3))
 g.setIndex([0,1,2,0,2,3])
 const defines=spray?{WX_SPRAY:1}:{}
 const uniforms={...u}
 if(!spray&&k.eco)defines.WX_ECO=1
 if(spray&&!k.eco)defines.WX_DETAIL=1
 if(!spray&&k.roofField?.tex){
   defines.WX_ROOFS=1
   uniforms.wxRoofs={value:k.roofField.tex}
   uniforms.wxGrid={value:k.roofField.grid}
 }
 const material=new T.ShaderMaterial({
   name:spray?'Wheel spray':'Wind-driven rain',
   transparent:true,depthWrite:false,depthTest:true,side:T.DoubleSide,
   // Keep the surface code underneath a transparent drop or cloud.
   blending:T.CustomBlending,blendEquation:T.AddEquation,
   blendSrc:T.SrcAlphaFactor,blendDst:T.OneMinusSrcAlphaFactor,
   blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,
   vertexShader:rainVertex,fragmentShader:rainFragment,defines,uniforms
 })
 material.forceSinglePass=true
 k.night?.bind?.(material,'vertex')
 const mesh=new T.Mesh(g,material)
 mesh.name=material.name
 mesh.renderOrder=spray?7:8
 mesh.frustumCulled=false;mesh.visible=false;mesh.matrixAutoUpdate=false
 group.add(mesh)
 return mesh
}

// A fixed pool retains the actual launch position and velocity. Spray
// left at the kerb continues its arc after the wheel has turned away.
function wheelMist(k,u,mesh){
 const {T,eye}=k,count=k.eco?288:960,rnd=k.rng(70513)
 const grid=u.wxGridLocal.value,levels=u.wxDeck.value.image.data
 const stream=()=>new T.InstancedBufferAttribute(new Float32Array(count*4),4).setUsage(T.DynamicDrawUsage)
 const from=stream(),launch=stream()
 mesh.geometry.setAttribute('wxFrom',from)
 mesh.geometry.setAttribute('wxLaunch',launch)
 mesh.geometry.instanceCount=0
 let cursor=0,time=0,dt=0,born=0,last=-99,visits=0
 function wheel(x,y,z,fx,fz,side,v,rate){
   const speed=abs(v),sign=v>0?1:-1
   // The film under a bridge is mostly water carried in by traffic.
   // Match the thinner coat and smaller puddles in the pavement pass.
   if(grid.z&&x>=grid.x&&z>=grid.y&&x<grid.x+64&&z<grid.y+64){
     const roof=levels[(Math.floor(x)&63)+((Math.floor(z)&63)<<6)]
     if(roof&&y+.386<grid.w+.5*roof)rate*=.37
   }
   const qty=Math.floor(dt*rate*speed*u.wxState.value.x*(k.eco?.46:1)+rnd())
   for(let j=0;j<qty;j++){
     const age=dt*rnd()
     const across=side*(.068+.139*rnd())*min(13,speed)
     const rear=sign*(.06+.106*rnd())*speed
     const rise=(.71+min(3.01,speed*.198))*(.348+.712*rnd())
     const shift=.158*(rnd()-.5)
     from.setXYZW(cursor,x-age*fx*v-fz*shift,y,z-age*fz*v+fx*shift,time-age)
     launch.setXYZW(cursor,-fx*rear-fz*across,rise,-fz*rear+fx*across,rnd())
     if(++cursor===count)cursor=0
     born++
   }
 }
 function traffic(x,z,fx,fz,len,width,v,y,kind){
   if(abs(v)<2.48||kind==='cycle'||kind==='parked'||!Number.isFinite(y))return
   // Traffic reports the centre of each body, including a +.74 m
   // shift for the articulated cab and a -2.125 m shift for its tail.
   // Both rear axles are 2.72 m aft of the model's unshifted origins.
   const bus=kind==='bus'||kind==='trailer'
   const axle=kind==='trailer'?.595:bus?(len<5.7?3.46:2.72):len*.63
   for(let side=-1;side<=1;side+=2){
     const s=side*(bus?1.106:max(.31,width-.079))
     wheel(x-fx*axle-fz*s,y-.113,z-fz*axle+fx*s,fx,fz,side,v,4.75)
   }
   if(++visits>=(k.eco?3:8))return false
 }
 function clear(){
   if(!mesh.visible&&!mesh.geometry.instanceCount)return
   mesh.visible=false;mesh.geometry.instanceCount=0
   cursor=0;last=-99
 }
 function update(now,step){
   time=now;dt=step;born=visits=0
   const c=k.playerCar
   if(dt>.0001&&c?.active&&abs(c.speed)>1.42){
     for(let i=0;i<4;i++){
       const side=i&1?1:-1,s=.829*side,back=i<2?1.46:-1.46
       const x=c.x-c.fz*s-c.fx*back,z=c.z+c.fx*s-c.fz*back
       const y=c.roadHeight(x,z)+.026
       if(Number.isFinite(y))wheel(x,y,z,c.fx,c.fz,side,c.speed,back*c.speed>0?12.7:6.8)
     }
   }
   if(dt>.0001)k.world?.motion?.v?.nearCars?.(eye.x,eye.z,k.eco?14:22,traffic)
   if(born){
     from.needsUpdate=launch.needsUpdate=true
     mesh.geometry.instanceCount=min(count,mesh.geometry.instanceCount+born)
     last=time
   }
   mesh.visible=time-last<.84&&time>=last
 }
 return {clear,update}
}
function precipitation(k,u){
 const {T,eye}=k,group=new T.Group()
 // Exclude these transients from the static street reflection cache.
 // The live rear-view camera still sees them through its own depth test.
 group.name='Street edges · rain and spray'
 group.visible=false;group.matrixAutoUpdate=false
 k.scene.add(group)
 u.wxHeight={value:720}
 const rain=particles(k,u,group,false),spray=particles(k,u,group,true)
 const count=k.eco?5400:13760,seeds=new Float32Array(count*4),rand=k.rng(215436)
 for(let j=0;j<seeds.length;j++)seeds[j]=rand()
 rain.geometry.setAttribute('wxSeed',new T.InstancedBufferAttribute(seeds,4))
 const mist=wheelMist(k,u,spray)
 function clear(){
   if(!group.visible)return
   group.visible=rain.visible=false
   mist.clear()
 }
 function update(time,dt,shelter){
   const intensity=u.wxState.value.y
   u.wxHeight.value=k.renderer?.domElement?.height||720
   rain.visible=intensity>.001&&u.wxShelter.value<34&&(!shelter||!!rain.material.defines.WX_ROOFS)
   rain.geometry.instanceCount=Math.floor(count*(.085+.915*intensity))
   // A tyre on the lift bridge can be more than ten metres above the
   // riverbed. Use the road that supports the moving car for this gate.
   const car=k.playerCar
   const level=car?.active&&Number.isFinite(car.y)?car.y:k.height?.(eye.x,eye.z)||0
   if(shelter||eye.y-level>10.1)mist.clear()
   else mist.update(time,dt)
   group.visible=rain.visible||spray.visible
 }
 function dispose(){
   group.removeFromParent()
   for(const mesh of group.children){mesh.material.dispose();mesh.geometry.dispose()}
 }
 return {clear,update,dispose}
}
})()
