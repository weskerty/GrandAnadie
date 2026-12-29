// Survey corrections to the high skyline. References and estimated details
// in research/skylineTowers.md. All dimensions local metres above street grade.
;(()=>{
'use strict'
const L=window.Landmarks||={},Q=Math.PI/2,S=[-1,1],{min,max,round,cos,sin}=Math
const steel=0xabb6b8,white=0xd6dbd6,dark=0x29363d,silver=0xbcc5c2,slate=0x48535a,
      brass=0xc1a572,gold=0xc7a35d,concrete=0xaaa59c,glass=0x334c59,roof=0x62696b
const rect=(x,z,w,d)=>[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]]
const screenTypes={
  crystal:[1.64,3.66,'#384e58','#a9babe',.033,.093],
  black:[2.98,4.16,'#41515a','#232c32',.068,.16],
  steel:[1.53,4.72,'#435f6e','#829399',.024,.064],
  piano:[1.54,4.14,'#42515b','#aeb8bb',.026,.074],
  bands:[1.59,3.45,'#23323e','#d5d9db',.011,.237],
  plate:[2.34,4.69,'#405461','#a4b3b8',.017,.051]
}
// Glass shared by the Times, 57th Street and the terraces. Optical data
// is per material so the mapped façades share one program, even when the
// shapes of the openings and the tints of the coatings differ.
const glassLibrary=`
#define TOWER_OPTICS
uniform vec4 tgFilm;
uniform vec4 tgMask;
uniform float tgType;
// Integrate a periodic band over its projected footprint. Horizontal
// slabs stay legible after the narrow vertical glazing bars disappear.
vec2 tgBands(vec2 uv,vec2 width,vec2 footprint){
  vec2 q=uv-.5+.5*width;
  vec2 a=q-.5*footprint,b=q+.5*footprint;
  return clamp(((floor(b)-floor(a))*width+min(fract(b),width)-min(fract(a),width))/footprint,0.,1.);
}
float tgRand(vec2 q){
  vec3 a=fract(q.xyx*vec3(.1031,.11369,.13787));
  a+=dot(a,a.yzx+23.93);
  return fract((a.x+a.y)*a.z);
}
#ifdef TOWER_FIELD
uniform sampler2D tgRoofs;
uniform vec4 tgGrid;
#endif
// A reflected street or skyline seen through several hundred separate panes.
// Sample along the reflected ray in world metres. Preserve the elevation of
// roof lines, then give the dominant intersection its own façade rhythm.
vec3 tgVista(vec3 site,vec3 N,vec3 R,float sharp,float polish,vec2 spread){
  vec3 sky=mix(vec3(.87,1.03,1.26),vec3(.112,.246,.497),smoothstep(.01,.81,R.y));
  #ifdef NY_SKY_AVAILABLE
    sky=nySky(R,sky,3.2-2.4*sharp+polish);
  #endif
  vec3 lower=mix(vec3(.081,.087,.09),vec3(.237,.266,.301),smoothstep(-.61,.0,R.y));
  #ifdef CITY_INTERIOR
    lower=nxOutside(lower);
    #ifndef NY_SKY_AVAILABLE
      sky=nxOutside(sky);
    #endif
  #endif
  vec3 horizon=mix(lower,sky,smoothstep(-.096,.036,R.y));
  vec2 tangent=vec2(N.z,-N.x);
  float distanceAlong=0.,height=0.,coverage=0.;
  float focus=1.;
  float facing=max(.23,dot(N,R));
  vec3 line=R/facing;
  #ifdef TOWER_FIELD
    vec2 uv=(site.xz-tgGrid.xy)*tgGrid.zw;
    vec2 dir=tgGrid.zw*line.xz;
    float d=9.8,strongest=0.;
    for(int j=0;j<13;j++){
      float Y=site.y+line.y*d;
      if(Y>550.||Y< -4.)break;
      float v=textureLod(tgRoofs,uv+d*dir,0.).r;
      float h=600.*v*v;
      float aa=1.07+d*(.009+.009*(1.-sharp));
      float hit=smoothstep(-aa,aa,h-Y)*smoothstep(3.,11.,h);
      float w=(1.-coverage)*hit;
      // Never slide a window grid from one depth to a different depth
      // across an occluding edge. Defocus only the ambiguous silhouettes.
      if(w>strongest){distanceAlong=d;strongest=w;}
      height+=w*h;
      coverage+=w;
      if(coverage>.994)break;
      d=d*1.307+2.9;
    }
    if(coverage<.003)return horizon;
    focus=smoothstep(.51,.94,strongest);
    height/=coverage;
  #else
    // Low power mode. Estimate a distant silhouette with a fixed world
    // origin so it still has parallax during a turn or a lateral pass.
    distanceAlong=42.+28.*smoothstep(4.,117.,site.y);
    vec2 block=floor((site.xz+line.xz*distanceAlong)/vec2(38.,34.));
    float t=tgRand(block);
    height=18.+t*t*187.;
    coverage=smoothstep(-2.,2.,height-site.y-line.y*distanceAlong);
  #endif
  vec3 target=site+line*distanceAlong;
  float along=dot(tangent,target.xz);
  float rise=target.y;
  float modern=smoothstep(46.,131.,height);
  float district=tgRand(vec2(floor(along/29.),floor(height*.046)));
  vec2 cell=vec2(along,rise)/mix(vec2(2.62,3.39),vec2(1.654,4.19),modern);
  vec2 q=.5-abs(fract(cell)-.5);
  float footprint=spread.x+spread.y*distanceAlong/facing;
  float detail=sharp*focus*(1.-smoothstep(.31,1.69,footprint))*(1.-smoothstep(54.,290.,distanceAlong));
  float aa=.068+.19*(1.-detail);
  vec2 edge=mix(vec2(.183,.176),vec2(.063,.088),modern);
  vec2 pane=smoothstep(edge-aa,edge+aa,q);
  float lit=.41+.38*max(0.,N.x)+.25*max(0.,-N.z);
  vec3 stone=mix(vec3(.29,.15,.101),vec3(.62,.554,.444),district);
  stone=mix(stone,vec3(.373,.39,.414),modern);
  vec3 glass=mix(vec3(.056,.077,.088),vec3(.188,.249,.292),modern);
  glass*=.67+.43*district+detail*.52*(tgRand(floor(cell))-.5);
  float opening=mix(.42+.265*modern,pane.x*pane.y,.93*detail);
  vec3 wall=mix(stone*lit,glass,opening)*(.67+.33*smoothstep(.0,.75,rise/max(5.,height)));
  wall+=vec3(.076,.073,.068)*(1.-smoothstep(.15,.82+aa,abs(height-rise-.37)));
  wall=mix(wall,vec3(.391,.445,.499),smoothstep(58.,610.,distanceAlong)*.76);
  #ifdef CITY_INTERIOR
    // Reflected windows recede with the opposite silhouette. Keep the
    // generated sky intact, especially at sunrise and in blue hour.
    float occupied=tgRand(vec2(floor(cell.x*.36),floor(cell.y))+district);
    float lamp=mix(.129,smoothstep(.604,.922,occupied),detail);
    vec3 tube=mix(vec3(.154,.086,.043),vec3(.1,.134,.165),modern);
    wall=nxOutside(wall)+nxCycle.x*tube*lamp*opening*step(1.,rise);
  #endif
  return mix(horizon,wall,coverage);
}
`
const glassPass=`
  vec3 Vt=inverseTransformDirection(normalize(vViewPosition),viewMatrix);
  vec3 Nt=inverseTransformDirection(normal,viewMatrix);
  vec3 Pt=cameraPosition-Vt*length(vViewPosition);
  vec2 uvT=vMapUv*tgMask.xy;
  vec2 localT=fract(uvT)-.5;
  vec2 fwT=max(fwidth(uvT),vec2(.001));
  vec2 spreadT=vec2(length(fwidth(Pt)),length(fwidth(Vt)));
  vec2 fadeT=1.-smoothstep(vec2(.124),vec2(.73),fwT);
  float sharpT=fadeT.x*fadeT.y;
  vec2 aaT=min(vec2(.184),fwT*.59+.004);
  vec2 openT=tgBands(uvT,2.*tgMask.zw,fwT);
  float paneT=openT.x*openT.y;
  if(tgType>=2.&&tgType<=4.){
    // Bronze returns, arched cast concrete and inverted loggias.
    float up=tgType==4.?-localT.y:localT.y;
    float radius=length(vec2(localT.x,max(0.,up-.023)));
    if(tgType>=3.)paneT*=mix(.894,1.-smoothstep(.39-aaT.y,.408+aaT.y,radius),sharpT);
    paneT*=mix(.938,smoothstep(.01-aaT.x,.02+aaT.x,abs(localT.x))*
                         smoothstep(.01-aaT.y,.02+aaT.y,abs(up+.228)),sharpT);
  }
  paneT*=1.-smoothstep(.48,.98,abs(Nt.y));
  if(paneT>.001){
    float inc=clamp(dot(Vt,Nt),.01,1.);
    float oblique=1.-inc;
    float fres=oblique*oblique*oblique;
    vec2 saltT=vec2(floor(dot(Pt.xz,Nt.xz)*.079),floor(.23+dot(Nt.xz,vec2(13.,17.))));
    float panel=tgRand(floor(uvT)+saltT);
    // A single film supplies both the lobby and the remote elevation.
    // Resolve larger groups of panes at a distance without repeating a
    // short texture across an entire tower or resampling the sky.
    vec2 bays=tgType==5.?vec2(2.,2.):tgType==6.?vec2(4.,3.):vec2(3.,2.);
    vec2 pT=uvT/bays,wT=fwT/bays;
    vec2 fadeCourse=1.-smoothstep(vec2(.24),vec2(1.03),wT);
    float stackT=tgRand(vec2(floor(pT.x),saltT.x+.111));
    float zoneT=tgRand(floor(pT)+saltT);
    float districtT=fadeCourse.x*fadeCourse.y;
    float highT=smoothstep(14.,80.,Pt.y);
    vec2 sillT=tgBands(uvT+vec2(.5,.464),vec2(.043,.093),fwT);
    float seamT=tgBands(pT+.5,vec2(.044,.038),wT).x;
    float sideT=.5+.5*dot(Nt.xz,vec2(.714,-.70));
    float course=tgRand(vec2(floor(uvT.y),saltT.x));
    float blind=tgRand(floor(uvT*vec2(.226,1.))+saltT);
    // The centre of a sealed pane bows slightly. Keep the discontinuity
    // at gaskets. Filter the bow and the installation tilt before subpixel.
    vec2 q=2.*localT;
    vec2 tilt=q*(1.-q.yx*q.yx)*vec2(.0091,.0043);
    tilt+=vec2(panel-.5,course*.47+panel*.53-.5)*.0117;
    vec3 rt=reflect(-Vt,Nt);
    rt=normalize(rt+sharpT*(tilt.x*vec3(Nt.z,0.,-Nt.x)+vec3(0.,tilt.y,0.)));
    vec3 reflected=tgVista(Pt,Nt,rt,sharpT,tgType==1.?.57:0.,spreadT);
    vec3 tintT=tgFilm.rgb;
    if(tgType==5.){
      float strip=tgRand(vec2(floor(uvT.x),.711));
      tintT*=mix(.866,.624+.509*strip,fadeT.x);
    }
    // Floor blinds are often drawn together over several neighboring
    // panes. The projected edge of a recessed shade moves with the eye.
    float drop=smoothstep(.48,.95,blind*.76+panel*.24)*.71;
    float fabric=smoothstep(.501-drop-aaT.y,.502-drop+aaT.y,localT.y-.022*Vt.y/inc);
    float layer=sharpT*mix(.75,1.12,panel);
    float recess=smoothstep(-.006,.051,min(tgMask.z-abs(localT.x),tgMask.w-abs(localT.y)));
    float polish=1.+layer*(.164*(panel-.5)+.206*(course-.5));
    vec3 room=vec3(.009,.012,.014)+outgoingLight*tgFilm.w+
      vec3(.051,.048,.042)*mix(.17,fabric,min(1.,layer))*(tgType==6.?.23:1.);
    room*=1.-sharpT*(.38*(1.-recess)+.17*smoothstep(.157,.34,localT.y));
    reflected=mix(reflected,vec3(dot(reflected,vec3(.24,.66,.1))),.127);
    // In direct skylight the undisturbed low-iron lights reflect a
    // cooler, deeper blue than neighbouring stone or oxidised bronze.
    // Draw the construction joints at the real material's pane pitch.
    float curtainT=highT*smoothstep(.322,.454,tgMask.z);
    float shadeT=.486+.373*sideT+.165*smoothstep(23.,300.,Pt.y);
    vec3 coatingT=tgType==5.?vec3(.49,.793,1.12):
      tgType==6.?vec3(.693,.773,.896):tgFilm.r>tgFilm.b?vec3(.932,.817,.72):vec3(.661,.874,1.016);
    vec3 fieldT=coatingT*shadeT*(1.+(.57*(stackT-.5)*fadeCourse.x+.356*(zoneT-.5)*districtT));
    reflected*=mix(vec3(1.),fieldT,curtainT);
    float jointsT=curtainT*clamp(.42*sillT.x+.426*sillT.y+.43*seamT,0.,.84);
    vec3 frameT=vec3(.038,.048,.055),trimT=vec3(.044,.04,.032);
    #ifdef CITY_INTERIOR
      if(nxCycle.x>.0||nxCycle.y>.0){
        float addressT=saltT.x*7.+saltT.y*19.+tgType*29.;
        float workT=tgType==5.||tgType==3.||tgType==4.?.118:tgType==2.?.492:.817;
        vec3 lampT=nxTenancy(uvT,addressT,workT,fwT);
        float shadeTn=mix(.518,.34+.253*panel+.112*course,sharpT);
        room=nxOutside(room)+lampT*shadeTn*(1.-.574*fabric*sharpT);
        frameT=nxOutside(frameT);
        trimT=nxOutside(trimT);
      }
    #endif
    vec3 result=room*(1.-.88*fres)+reflected*mix(tintT*polish,vec3(.872),fres);
    result=result*(1.-jointsT)+jointsT*frameT;
    result+=curtainT*trimT*smoothstep(.817,.99,zoneT)*districtT;
    if(tgType==1.)result=mix(result,outgoingLight,.26+.19*(1.-smoothstep(.008,.033,fwT.y))*smoothstep(.33,.54,fract(localT.y*21.)));
    outgoingLight=mix(outgoingLight,result,paneT);
  }
  #include <opaque_fragment>`
function glazing(k,m,mask,coat,mode=0){
 const T=k.T
 m.userData.towerPitch=[1/(m.map.repeat.x*mask[0]),1/(m.map.repeat.y*mask[1])]
 m.customProgramCacheKey=()=> 'Manhattan tower daylight 2'
 m.onBeforeCompile=s=>{
   s.uniforms.tgFilm={value:new T.Vector4(...coat)}
   s.uniforms.tgMask={value:new T.Vector4(...mask)}
   s.uniforms.tgType={value:mode}
   glazing.environment(k,s)
   s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',glassPass)
 }
 return m
}
glazing.environment=(k,s)=>{
 if(k.roofField?.tex&&!k.eco){
   s.uniforms.tgRoofs={value:k.roofField.tex}
   s.uniforms.tgGrid={value:k.roofField.grid}
   s.fragmentShader='#define TOWER_FIELD\n'+glassLibrary+s.fragmentShader
 }else s.fragmentShader=glassLibrary+s.fragmentShader
 k.skyProbe?.(s)
 k.night?.emission(s)
}
window.CityTowerGlazing=glazing
const tint={crystal:[.242,.302,.333,.229],black:[.158,.185,.195,.283],steel:[.215,.272,.324,.23],piano:[.159,.194,.225,.23],bands:[.134,.16,.174,.254],plate:[.197,.232,.25,.264]}
function curtain(k,type){
 const T=k.T,[dx,dy,base,frame,fw,fh]=screenTypes[type]
 const rng=k.rng(336+type.charCodeAt(0)),map=k.tex(512,1024,c=>{
  for(let j=0;j<8;j++)for(let i=0;i<8;i++){
   const x=i*64,y=j*128
   const fill=(u,v,w,h,col)=>{c.fillStyle=col;c.fillRect(x+u,y+v,w,h)}
   fill(0,0,64,128,frame)
   fill(fw*64-1,fh*128-1,64-128*fw+2,128-256*fh+2,'#1e292c')
   fill(fw*64,fh*128,64-128*fw,128-256*fh,base)
   const shade=rng()
   fill(fw*64,fh*128,64-128*fw,128-256*fh,shade>.32?'#a7c2d7'+(18+round(rng()*44)).toString(16):'#03090938')
   if(rng()<.32)fill(fw*64,fh*128+2,64-128*fw,11+rng()*52,rng()<.19?'#ecce9088':'#b2b9b852')
   if(rng()<.88)fill(6,fh*128+3,26+rng()*20,2,rng()<.16?'#ffe9b5bc':'#d2effb42')
   fill(0,1,64,2,'#ffffff5c')
   fill(0,127,64,1,'#00000077')
   if(type==='piano')for(let a=0;a<128;a+=6)fill(0,a,64,1.42,'#c7d0cfca')
   if(type==='black'){
    fill(32,21,1.5,86,'#26333b')
    fill(4,22,56,4,'#1921268a')
    fill(1,3,1,119,'#b2babe6a')
   }
  }
 })
 map.wrapS=map.wrapT=T.RepeatWrapping
 map.repeat.set(1/(dx*8),1/(dy*8));map.anisotropy=4
 const mat=new T.MeshStandardMaterial({map,roughness:.34,metalness:.16})
 return glazing(k,mat,[8,8,.5-fw,.5-fh],tint[type],type==='piano'?1:0)
}
function context(k,lod){
 const {box:B,rod:R,plane:P,group:G,T}=k,cache=k.shared.skyTowers||={},near=!lod,mid=lod<2
 const skin=t=>cache[t]??=curtain(k,t)
 // Same 24 vertices and 12 triangles as k.box. Use whole window courses
 // where a physical mullion or floor-edge beam determines the exact pitch.
 let unit,matrix
 function glazedBox(x,y,z,w,h,d,wall,modules){
  const m=typeof wall==='string'?skin(wall):wall
  if(!modules||!m.userData?.towerPitch){B(x,y,z,w,h,d,m);return}
  unit ||= new T.BoxGeometry()
  matrix ||= new T.Matrix4()
  const uv=unit.attributes.uv,[dx,dy]=m.userData.towerPitch
  for(let i=0;i<24;i++){
   const width=(i<8?modules[2]:modules[0])*dx,height=(i>=8&&i<16)?d:modules[1]*dy
   uv.setXY(i,(i&1)*width,i&2?0:height)
  }
  k.add(unit,m,matrix.makeScale(w,h,d).setPosition(x,y,z))
 }
 // Roof caps prevent the wall repeat from turning onto the horizontal face.
 function volume(x,z,w,d,y,h,wall,cap=roof,modules){
  glazedBox(x,(h+y)*.5-.03,z,w,h-y-.06,d,wall,modules)
  B(x,h-.046,z,w+.038,.092,d+.038,cap)
 }
 function word(title,x,y,z,w,h,angle=0,negative=false){
  if(!mid)return
  const key=title+negative
  if(!cache[key]){
   const map=k.tex(512,96,c=>{
    c.fillStyle=negative?'#252d30':'#f1ede4'
    c.font='bold 78px Georgia';c.textBaseline='middle';c.textAlign='center'
    c.scale(484/c.measureText(title).width,1)
    c.fillText(title,c.measureText(title).width*256/484,48)
   })
   cache[key]=new T.MeshStandardMaterial({map,alphaTest:.46,roughness:.63})
  }
  P(x,y,z,w,h,cache[key],angle)
 }
 function entrance(x,z,angle,w,title,trim=steel,y=5.92,finish='plate'){
  if(!mid)return
  G(x,0,z,angle,()=>{
   const e=k.frame().elements
   const foot=u=>k.height?(k.height(e[12]+u*e[0]+.3*e[8],e[14]+u*e[2]+.3*e[10])-e[13])||0:0
   const base=foot(0),floor=min(base,foot(-w*.5),foot(w*.5))-.43
   y=max(y,base+5.37)
   const n=max(2,round(w/1.4))
   glazedBox(0,(y+floor)*.5,.105,w,y-floor,.245,finish||glass,[n,1,1])
   B(0,y-.21,.46,w+.34,.42,1.5,trim)
   B(0,y-1.03,.239,w,1.04,.095,dark)
   word(title,0,y-1.06,.312,min(w*.72,title.length*.37),.54)
   if(near){
    for(let i=0;i<=n;i++){
      const u=w*(i/n-.5),lo=foot(u)-.15
      B(u,(y+lo-1.02)*.5,.273,.073,y-lo-1.02,.121,trim)
      if(i<n){
        const v=u+w/n,rise=foot(v)-foot(u)
        B((u+v)*.5,lo+rise*.5+.214,.275,Math.hypot(w/n,rise),.226,.12,trim,0,0,Math.atan2(rise,w/n))
      }
    }
    B(0,base+2.87,.277,w,.105,.132,trim)
    for(const s of S){
      R(.23*s,base+.79,.416,.23*s,base+1.81,.416,.024,brass,6)
      for(const v of [.82,1.76])B(.23*s,base+v,.344,.053,.048,.149,brass)
    }
    for(let i=-2;i<=2;i++)B(w*i/5,y-.432,.883,.38,.038,.17,0xf4dcb0)
   }
  })
 }
 function plant(x,z,w,d,y,h,c=slate){
  B(x,y+h*.5,z,w,h,d,c)
  if(mid)for(const s of S){
   for(let i=0;i<5;i++)B(x,y+h*(.2+.14*i),z+s*d*.5,w*.92,.12,.12,dark)
   if(near)for(let i=0;i<5;i++)B(x+s*w*.5,y+h*(.2+.14*i),z,.12,.12,d*.91,dark)
  }
 }
 return {B,R,G,P,word,volume,glazedBox,entrance,plant,k,T,skin,near,mid,cache}
}
// The adjacent terraces module calls this only when a tile is built.
window.CityTowerKit=context
function tower(name,bin,north,h,draw,walls){
 L[name]={bins:[bin],north,h,...(walls?{walls,ignoreBins:[bin]}:{}),
  build(k,b,lod=0){k.group(b.x,0,b.z,b.ry,()=>draw(context(k,lod)))}
 }
}
// Tribeca. Split the perimeter into offset projecting rooms, then
// dissolve the repetition into ten larger, cantilevered penthouses.
tower('leonard56','1088646',31.8,250.2,({B,G,R,near,mid,k,volume,plant,entrance,skin})=>{
 const slab=0xb8b5ad,shadow=0x656864
 volume(1,-2.6,32,27,-1.3,7.2,'crystal',slab)
 B(17.34,2.74,-2.6,.68,8.3,7.9,shadow)
 entrance(17,-9.34,Q,5.86,'56 LEONARD',silver,5.92,'crystal')
 if(mid){
  // Reflective drop at the Church and Leonard corner.
  const chrome=k.mat(0x8c979d,.096,.87)
  k.sphere(17.64,2.28,-13.09,6.66,2.39,4.56,chrome)
  for(const s of S)B(-14.77,2.97,-2.6+s*11,.78,8.5,.78,slab)
 }
 function box(x,z,w,d,y,h,balcony=0){
  const t=h-y
  B(x,y+t*.5-.137,z,w,t-.274,d,skinGlass)
  B(x,h-.235,z,w+.62,.38,d+.62,slab)
  if(mid){
   B(x,y+.12,z,w+.27,.23,d+.27,shadow)
   if(balcony){
    const bw=w*.49,dx=x+(w-bw)*.5*balcony,dz=z+balcony*(d*.5+1.19)
    B(dx,y+.13,dz,bw,.33,2.56,slab)
    B(dx,y+.78,dz+balcony*1.2,bw,1,.07,0x79959d)
    B(dx,y+1.31,dz+balcony*1.2,bw,.052,.102,silver)
    if(near)for(const s of S)B(dx+s*bw*.5,y+.78,dz,.078,1,2.35,0x77909a)
   }
   if(near)for(const s of S){
    B(x+s*w*.5,y+t*.5,z,.141,t-.46,.28,white)
    B(x,y+t*.5,z+s*d*.5,.144,t-.46,.17,white)
   }
  }
 }
 const skinGlass=skin('crystal')
 for(let j=0;j<51;j++){
  const base=j<8,offset=(j*13%9)-4,y=7.2+j*3.71
  const x=1+(base?.72:.31)*offset,z=-1.52+((j*7%5)-2)*.73
  const w=base?34+j%3:27.9+(j%4)*.45,d=base?25:22.5+(j%3)*.88
  box(x,z,w,d,y,y+3.71,j%2?1:-1)
  if(mid){
   const s=j%2?1:-1
   volume(x+s*(w*.5+1.14),z+s*((j*5)%11-5),2.51,7.7,y+.04,y+3.69,'crystal',slab)
   B(x+s*(w*.5+1.12),y+3.5,z+s*((j*5)%11-5),2.84,.35,8,slab)
  }
 }
 let y=196.41
 for(const [x,z,w,d,t] of [[2,-1,32,27,4.5],[-3,-4,28,25,5.1],[5,-2,36,22,4.7],[-3,4,32,20,5.7],[2,-4,26,25,4.96],[4,3,35,23,5.17],[-4,-2,29,26,6],[2,1,24,24,4.8],[5,-6,25,19,5.4],[-3,-2,31,22,5.24]]){
   box(x,z,w,d,y,y+t,x<0?1:-1);y+=t
 }
 plant(-3,-1,15,13,y,250.2-y,shadow)
},[rect(1,-2.6,32,27),rect(18,-13.1,9.95,7)])
// The supplied triangle represents a construction placeholder. Keep the
// main bar inside the gap between 258 Fifth and West 29th.
tower('fifth262','1091939',28.6,262.13,({B,R,G,P,near,mid,k,T,volume,plant,cache})=>{
 // See 262fifthavenue.com and slcearch.com/project/262-fifth-avenue.
 // Silver sculpted masonry on the narrow end, a dark exposed service
 // spine at the opposite end, continuous living-room glass.
 if(!cache.cast262){
  const map=k.tex(384,384,c=>{
   const rng=k.rng(262)
   for(let i=-1;i<17;i++)for(let j=-1;j<26;j++){
     const x=i*24+(j%2)*12,y=j*16,g=c.createLinearGradient(x,y,x+21,y+11)
     g.addColorStop(0,rng()>.6?'#b6b8b3':'#8b9195')
     g.addColorStop(.34,rng()>.4?'#fbfaf2':'#ececea')
     g.addColorStop(.54,rng()>.45?'#c8ccd0':'#aab2b9')
     g.addColorStop(1,rng()>.4?'#595f68':'#898d92')
     c.fillStyle=g;c.fillRect(x,y,24,16)
     c.fillStyle='#080d158c';c.fillRect(x,y,24,1.12);c.fillRect(x,y,.89,16)
     c.fillStyle='#f3f1e88c';c.fillRect(x+1,y+1,22,.83)
   }
  })
  map.wrapS=map.wrapT=T.RepeatWrapping
  cache.cast262=new T.MeshStandardMaterial({map,roughness:.505,metalness:.116,vertexColors:true,emissive:0x191a1b})
  cache.cast262.name='262 • pressed aluminium'
  // The texture contains 384 pressed units, independent of porthole pitch.
  cache.cast262.onBeforeCompile=s=>{
   s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','diffuseColor*=texture2D(map,vMapUv*2.664);')
  }
  cache.lobby262=new T.MeshStandardMaterial({color:0x503f31,metalness:.21,roughness:.28})
  cache.lobby262.onBeforeCompile=s=>{
   window.CityLocalGlass?.(k,s,true)
   s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
     vec3 V=normalize(vViewPosition),N=inverseTransformDirection(normal,viewMatrix);
     vec3 ray=inverseTransformDirection(reflect(-V,normal),viewMatrix);
     vec3 sky=mix(vec3(.032,.044,.052),vec3(.324,.388,.543),smoothstep(.0,.23,ray.y));
     #ifdef CITY_LOCAL_GLASS
      vec3 p=cameraPosition-inverseTransformDirection(V,viewMatrix)*length(vViewPosition);
      vec2 slope=vec2(dot(ray.xz,vec2(N.z,-N.x)),ray.y)/max(.077,dot(N,ray));
      sky=mirrorVista(p,N,slope,sky,sky,.818);
     #endif
     outgoingLight=outgoingLight*.68+sky*(.219+.362*pow(1.-abs(dot(V,normal)),2.));
     #include <opaque_fragment>`)
  }
  cache.warm262=new T.MeshBasicMaterial({color:0xe6b668})
  const ports=cache.cast262.clone()
  ports.name='262 • circular glazing'
  ports.onBeforeCompile=s=>{
   cache.cast262.onBeforeCompile(s)
   window.CityLocalGlass?.(k,s,true)
   s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
    vec2 uv=fract(vMapUv)-.5;
    float edge=length(uv*vec2(1.095,1.));
    float px=min(.164, .001+fwidth(edge)*.68);
    vec3 view=normalize(vViewPosition),n=inverseTransformDirection(normal,viewMatrix);
    vec3 rd=inverseTransformDirection(reflect(-view,normal),viewMatrix);
    vec3 sky=mix(vec3(.022,.036,.06),vec3(.332,.452,.669),smoothstep(-.05,.5,rd.y));
    #ifdef CITY_LOCAL_GLASS
      vec3 p=cameraPosition-inverseTransformDirection(view,viewMatrix)*length(vViewPosition);
      vec2 slope=vec2(dot(rd.xz,vec2(n.z,-n.x)),rd.y)/max(.052,dot(rd,n));
      sky=mirrorVista(p,n,slope,sky,sky,.91);
    #endif
    float blind=fract(sin(dot(floor(vMapUv),vec2(.213,36.232)))*7365.);
    vec3 pane=mix(.035*vec3(.76,.92,1.),sky,.216+pow(1.-abs(dot(normal,view)),3.)*.513);
    pane=mix(pane,vec3(.139,.101,.069),smoothstep(.11,.14,uv.y+blind-.924)*.667);
    vec3 edging=mix(vec3(.016),vec3(.278),smoothstep(-.05,.18,-uv.y));
    vec3 rim=mix(pane,edging,smoothstep(.254-px,.265+px,edge));
    outgoingLight=mix(rim,outgoingLight,smoothstep(.279-px,.293+px,edge));
    #include <opaque_fragment>`)
  }
  cache.ports262=ports
 }
 const panel=new T.PlaneGeometry(),colors=new T.Float32BufferAttribute(new Float32Array(12),3),M=new T.Matrix4(),tone=new T.Color()
 panel.setAttribute('color',colors)
 function veneer(x,z,a,w,l,h,u,v,c,mat=cache.cast262){
   tone.set(c)
   for(let i=0;i<4;i++){
     panel.attributes.uv.setXY(i,(i%2)*u,i<2?v:0)
     colors.setXYZ(i,tone.r,tone.g,tone.b)
   }
   G(x,(l+h)/2,z,a,()=>k.add(panel,mat,M.makeScale(w,h-l,1)))
 }
 const east=14.552,spine=0x303439
 volume(1.6,.4,26.4,15.6,-1,7.1,0x45484c)
 volume(1.64,.2,17.84,15.2,7.1,239,'plate',slate,[6,49,3])
 B(-9.76,123.05,.2,5.08,232.1,15.47,spine)
 B(12.54,123.05,.2,4,232.1,15.43,steel)
 veneer(14.843,.4,Q,15.593,-.148,7.1,3,1.5,white)
 veneer(east,.2,Q,15.415,7.1,239,3,49,white,cache.ports262)
 veneer(-12.316,.2,-Q,15.468,7.1,239,3,49,0x42484e)
 for(const s of S){
  veneer(-9.76,.2+s*7.76,s>0?0:Math.PI,5.078,7.1,239,1,49,0x363c42)
  veneer(12.54,.2+s*7.74,s>0?0:Math.PI,3.998,7.1,239,1,49,white)
  B(-7.275,123.05,.2+s*7.753,.164,231.87,.226,steel)
  B(10.571,123.05,.2+s*7.713,.128,231.87,.198,silver)
 }
 if(mid){
  for(let i=0;i<49;i++){
   const y=7.1+i*231.9/49
   for(const s of S){
    B(1.651,y,.2+s*7.667,17.84,.174,.184,steel)
    if(near)P(-9.76,y,.2+s*7.784,5.044,.052,0x161c20,s<0?Math.PI:0)
   }
  }
  for(let i=-1;i<=1;i++)B(-12.352,123.051,.2+i*4.018,.089,231.868,.113,0x1b2024)
  // Circular vestibule with shallow disc canopy, bronze returns and warm cove.
  G(14.866,0,.4,Q,()=>{
   const f=k.frame().elements,base=(k.height?.(f[12],f[14])||f[13])-f[13]
   B(0,1.739+base,.05,7.541,3.583,.136,0x796451)
   B(0,1.826+base,.148,4.517,3.609,.093,0x393534)
   P(0,1.739+base,.226,4.315,3.413,cache.lobby262)
   R(0,3.581+base,-.366,0,3.933+base,-.366,4.038,0x43372d,near?42:21)
   R(0,3.521+base,-.366,0,3.58+base,-.366,3.96,cache.warm262,near?42:21)
   R(0,3.487+base,-.365,0,3.529+base,-.365,3.846,0xbd9162,near?42:21)
   if(near){
    for(let j=-4;j<=4;j++){
     const t=j*.327
     B(1.232*sin(t),base+1.774,.194+1.232*cos(t),.403,3.427,.031,cache.lobby262,t)
     if(j%2===0)B(1.249*sin(t),base+1.774,.194+1.249*cos(t),.047,3.431,.078,0x46382b,t)
    }
    for(let s of S){
     B(s*1.367,base+1.762,.269,.081,3.5,.078,brass)
     B(s*2.206,base+1.762,.182,.081,3.5,.078,brass)
     B(s*1.679,base+1.431,.393,.061,1.46,.058,brass)
     for(let i=0;i<22;i++)P(s*(2.259+i*.064),base+1.72,.148,.019,3.371,0xa98e6e)
     B(5.761*s,base+.259,.491,3.96,.48,.933,0x3e3b32)
     const leaves=new T.OctahedronGeometry(1,0),rng=k.rng(1833+s)
     for(let i=0;i<93;i++){
      const x=(3.956+rng()*3.593)*s
      const h=.66+.175*sin(x*3.05)+.113*rng()
      k.add(leaves,[0x37492c,0x445836,0x68773d,0x344529][i%4],M.makeScale(.114+rng()*.088,.159+rng()*.135,.144+rng()*.085).setPosition(x,base+h,.194+.589*rng()))
     }
     leaves.dispose()
     B(5.761*s,base+.494,.491,3.992,.073,.975,0x978368)
     B(1.182*s,base+1.343,.593,.051,1.326,.054,gold)
     B(1.768*s,base+1.432,.314,.069,1.472,.049,gold)
    }
   }
  })
 }
 plant(-9,.2,3,11.44,239,1.53)
 B(2.6,239.23,.2,14.2,.47,5.2,0x568486)
 for(const s of S){
   B(1+s*12,250.45,.2,2.33,23.1,15.5,silver)
   B(1+s*10.8,250.16,.2,.16,22.26,15.44,gold)
   veneer(1+s*13.187,.2,s*Q,15.5,239,262.06,3,5,s>0?white:0x41484a)
   if(mid){
      B(1,239.84,.2+s*7.531,21.631,.049,.047,brass)
      for(let j=-5;j<=5;j++)B(1+j*2.095,239.41,.2+s*7.531,.041,.904,.041,steel)
   }
 }
 panel.dispose()
 B(1,261.56,.2,26.4,1.14,15.6,steel)
 const N=near?48:mid?23:14
 // Continuous brass-lined soffit and planar outer face, no stairs on arch.
 const fill=[],idx=[]
 for(let i=0;i<=N;i++){
   const a=Math.PI*(i/N-.5),x=1+10.81*sin(a),h=250.31+10.79*cos(a)
   fill.push(x,h,-7.557,x,h,7.957,x,261.34,-7.557,x,261.34,7.957)
   if(i){
     const j=(i-1)*4
     idx.push(j,j+4,j+1,j+1,j+4,j+5,j,j+2,j+4,j+2,j+6,j+4,j+1,j+5,j+3,j+3,j+5,j+7)
   }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(fill,3));g.setIndex(idx);g.computeVertexNormals()
 k.add(g,gold);g.dispose()
},[rect(1.6,.4,26.4,15.6)])
// Related / KPF. Dark cast-metal bays, corner loggias and high terrace.
tower('hudson55','1089412',28.6,237.4,({B,R,near,mid,volume,plant,entrance})=>{
 volume(-3,.1,56.3,56.8,-2.73,9.12,'plate',slate)
 entrance(-31.12,-5,-Q,16.23,'55 HUDSON YARDS',steel,8.1)
 entrance(-4,-28.31,Math.PI,12.1,'55 HUDSON YARDS',dark,7.71)
 volume(-3,.1,56.8,57.1,9.12,49.3,'black',slate)
 volume(-7,-5,46.9,46.1,49.3,228.35,'black',dark,[16,43,16])
 volume(-7,-5,46.65,45.86,228.35,237.4,0x465054,slate)
 if(mid)for(const s of S){
  B(-7+s*23.71,139,-5,.51,178.8,.53,slate)
  for(let j=0;j<=16;j++){
   B(-7+46.8*(j/16-.5),139,-5+s*23.07,.168,178.8,.279,dark)
   B(-7+s*23.52,139,-5+46*(j/16-.5),.237,178.8,.178,dark)
  }
  for(let j=0;j<9;j++){
   B(-7,228.88+j*.91,-5+s*22.99,46.87,.28,.34,dark)
   B(-7+s*23.42,228.88+j*.91,-5,.32,.28,45.68,dark)
  }
  for(let i=0;i<4;i++){
   const y=124+i*24.96
   B(7,y,-5+s*23.19,16,3.86,.28,0x1c292e)
   B(7,y-1.92,-5+s*23.66,16,.31,1.36,steel)
   if(near)B(7,y-1.34,-5+s*24.22,16,1.05,.082,glass)
  }
  for(let i=-3;i<=3;i++)B(-3+i*7.77,3.19,.1+s*28.5,.47,11.82,.45,dark)
  if(near)for(let j=0;j<43;j++){
   B(-7,49.7+j*4.16,-5+s*23.21,47.26,.49,.38,dark)
   B(-7+s*23.64,49.7+j*4.16,-5,.38,.49,46.61,dark)
  }
 }
 if(mid)for(let i=0;i<6;i++)plant(21,20-i*7,2.1,5.21,49.3,.85,0x455b42)
},[rect(-3,.1,56.3,56.8)])
// Lexington Avenue. Roof slopes south, supported above a 48 m square
// shaft. The summit and street-facing edge differ by a full building width.
function citi({B,R,G,near,mid,k,T,entrance,volume,word}){
 function wedge(x,z,w,d,y,h){
  const u=w*.5,v=d*.5
  const p=[[-u,y,v],[u,y,v],[u,y,-v],[-u,y,-v],[u,h,-v],[-u,h,-v]]
  const g=new T.BufferGeometry(),positions=[]
  for(let i of [0,1,4,4,5,0,1,2,4,0,5,3,2,3,5,5,4,2])positions.push(...p[i])
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.computeVertexNormals()
  k.add(g,0xbbc1c3,new T.Matrix4().makeTranslation(x,0,z))
  if(mid){
   for(let i=1;i<14;i++){
    const j=i/14,t=h-j*(h-y)
    B(x,t+.08,-v+z+d*j,w,.103,.155,0x919a9e,0,Q*.5)
    B(x,t,z-v-.03,w,.1,.11,0x9ba4a7)
   }
   for(let i=0;i<=8;i++){
     const q=x+w*(i/8-.5)
     R(q,h-.09,z-v+.143,q,y+.04,z+v,.075,silver,5)
   }
  }
 }
 // Raised office slab, cruciform supports and service core.
 G(-34.4,0,-.41,0,()=>{
  volume(0,0,15.4,15.3,-1.83,35.31,'bands',white)
  for(const s of S){
   B(0,16.85,s*21,6.94,36.6,6.04,white)
   B(s*21,16.85,0,6.04,36.6,6.94,white)
   if(mid)for(let i=-2;i<=2;i++){
    B(s*24.055,17.54,i*1.25,.044,34.9,.038,steel)
    B(i*1.25,17.54,s*24.055,.038,34.9,.044,steel)
   }
  }
  B(0,35.59,0,48.1,1.68,48.1,white)
  volume(0,0,48,48,36.35,230.95,'bands',white,[30,56,30])
  wedge(0,0,48,48,230.91,279.0)
  if(mid)for(const s of S){
   for(let i=0;i<=7;i++)B(0,36.74+24.18*i,s*24.043,48.08,.212,.087,0x9da3a4)
   for(const t of S)B(s*23.93,133.63,t*23.93,.259,194.25,.259,white)
   // Keep only the end piers solid. The uninterrupted ribbon extends
   // the full length of each face.
  }
  entrance(-7.7,0,-Q,9.2,'601 LEXINGTON',silver,7.25,null)
 })
 volume(13.56,-.5,38.4,58,-1.74,25.68,'bands',steel)
 volume(47.28,-14.31,28.58,29.51,-1.26,25.59,'bands',steel)
 entrance(12.6,28.5,0,15.3,'THE HUGH',slate,6.5,null)
 for(const s of S)B(12.21,9.37,s*29-.5,40,.68,1.01,white)
 // Angular church underneath the cantilever.
 G(-51.93,0,-21.28,Math.PI,()=>{
   volume(0,0,18.27,15.79,-1.6,9.46,concrete,white)
   wedge(0,0,18.33,15.81,9.42,25.22)
   if(mid){
    B(0,4.36,7.93,15,8.78,.18,dark)
    B(0,5,8.03,.22,8.81,.198,brass)
    B(0,6.64,8.04,4.53,.22,.213,brass)
   }
 })
 if(mid){
  B(-36,5.78,20.15,17,.52,14,white)
  for(let i=0;i<4;i++)B(-44+i*3.45,2.51,25.82,.29,6.29,.32,steel)
  word('601',-40,4.98,26.69,4.3,1.07)
 }
}
tower('citicorp601','1036474',28.6,279,citi,[
 rect(-34.4,-.41,15.4,15.3),rect(-34.4,20.59,6.94,6.04),rect(-34.4,-21.41,6.94,6.04),
 rect(-13.4,-.41,6.04,6.94),rect(-55.4,-.41,6.04,6.94),rect(-51.93,-21.28,18.27,15.79),
 rect(13.56,-.5,38.4,58),rect(47.28,-14.31,28.58,29.51)
])
// Eighth Avenue. The square cross occupies the western end of the
// one-half block podium. The mast rises beyond the open ceramic sun screen.
tower('timesBuilding','1087186',28.6,318.8,({B,R,G,mid,near,volume,glazedBox,word,entrance,plant})=>{
 volume(23,-.32,72,54.74,-2.2,20.36,'piano',concrete)
 volume(-36.55,-.51,47.52,44.1,-2.18,8.92,'plate',steel)
 entrance(-60.33,-.52,-Q,18.7,'620 EIGHTH AVENUE',white,6.2)
 entrance(22.1,27.06,0,13.2,'The New York Times',white,6.8)
 G(-36.55,0,-.51,0,()=>{
  volume(0,0,47.1,43.2,8.92,228,'piano',roof,[31,53,28])
  for(const s of S){
   volume(.18,25.04*s,18.17,7.48,8.87,227.91,'piano',steel)
   glazedBox(s*23.6,118,0,.51,218.38,31.82,'piano',[1,53,21])
  }
  plant(0,0,16.91,21.15,228,12.57)
  for(let j=0;j<4;j++)G(0,0,0,j*Q,()=>{
    const side=j%2,half=side?15:9.11,offset=side?23.93:28.97
    for(const s of S){
     B(s*half,131.4,offset,.38,248,.42,silver)
     if(mid){
       for(let i=0;i<9;i++){
        const y=9+i*24.08,u=s*(side?20.9:16.2),v=side?23.63:22.16
        R(u-5.69,y,v,u+5.69,y+24.05,v,.143,white,5)
        R(u+5.69,y,v,u-5.69,y+24.05,v,.143,white,5)
       }
       B(s*(side?21.48:22.91),118.35,side?23.77:22.15,.4,219.32,.41,silver)
     }
    }
    const steps=near?42:mid?23:10
    for(let i=0;i<steps;i++)B(0,228.2+26.54*i/steps,offset,half*2,.34*26.54/steps,.17,0xbac7cc)
    if(mid){
     for(let i=-3;i<=3;i++)B(half*i/4,241.66,offset,.14,27,.21,white)
     if(near)for(let i=0;i<=52;i++)B(0,9.11+4.156*i,offset,half*2,.14,.17,white)
    }
  })
  word('The New York Times',-24.34,20.07,0,24.7,3.2,-Q,true)
  for(const [y,h,r] of [[239,255,1.69],[255,273,1.06],[273,293,.683],[293,308,.38],[308,318.8,.173]])R(0,y,0,0,h,0,r,steel,mid?10:6)
  if(mid)for(const s of S){
    R(0,273,0,s*9.5,228,0,.082,white,4)
    R(0,273,0,0,228,s*8,.082,white,4)
  }
 })
 if(mid){
   for(let x=0;x<=4;x++)plant(x*13.2-4,-9,8.51,12.07,20.36,2.61)
   for(let i=-3;i<=3;i++)B(-60.62,3.47,i*5.8,.496,10.67,.65,white)
 }
},[rect(-36.55,-.51,47.52,44.1),rect(23,-.32,72,54.74)])
// 425 Park, east side of the avenue. The rear spine holds three upward
// projecting fins. Two recessed, diagonal truss levels separate the volumes.
tower('park425','1036505',28.6,262.2,({B,G,near,mid,R,volume,entrance,plant})=>{
 volume(-2,.04,35.5,55.18,-2.67,13.9,'steel')
 entrance(-19.75,-7.67,-Q,15.67,'425 PARK AVENUE',white,10.2)
 entrance(-19.75,14.17,-Q,12.63,'FOUR TWENTY FIVE',brass,8.1)
 for(const [x,w,d,y,h] of [[-1.8,39.6,59.35,13.9,47.12],[.4,34.6,55.03,58.24,111.52],[3.93,27.33,47.9,124.26,209.84]]){
   volume(x,0,w,d,y,h,'steel',silver,[5*round(w/7.5),round((h-y)/4.57),7*round(d/10.7)])
   for(const s of S){
    B(x,h-.66,s*d*.5,w+.34,1.29,.4,white)
    B(x+s*w*.5,h-.66,0,.36,1.29,d+.34,white)
    if(mid){
     for(let i=-3;i<=3;i++)B(x+s*w*.5,(y+h)*.5,d*i/7,.59,h-y,.416,white)
     for(let i=0;i<=5;i++)B(x+w*(i/5-.5),(y+h)*.5,d*.5*s,.46,h-y,.63,silver)
     if(near)for(let i=0;i<round((h-y)/4.57);i++)B(x+s*w*.5,y+.3+i*4.57,0,.15,.13,d+.16,silver)
    }
   }
 }
 for(const [y,h,x,w,d] of [[47.1,58.24,-14.23,28.5,49],[111.52,124.26,-9.46,23.68,43.11]]){
   volume(x+w*.58,0,w,d-3,y,h,'plate',silver)
   for(const s of S){
    R(x,y,d*.5*s,x+w,h,d*.5*s,.57,white,6)
    R(x+w,y,d*.5*s,x,h,d*.5*s,.57,white,6)
    for(let j=0;j<2;j++)R(x,y,d*(j/2-.25),x,h,d*(j/2-.25)+s*d*.25,.51,white,6)
   }
   if(mid)for(let j=-2;j<=2;j++)plant(x-1.36,j*7.64,1.36,5.47,y,.91,0x56724a)
 }
 B(15.58,108.68,0,5.14,221,40.32,steel)
 plant(6,0,15.38,39.56,209.84,9.4)
 for(let i=-1;i<=1;i++){
   const u=i*18.61
   B(16.6,132.57,u,4.13,259.26,1.06,white)
   B(10.62,240.62,u,8.16,43.16,.91,0xdde1df)
   if(mid)for(let j=0;j<=6;j++)B(6.58+1.22*j,240.47,u,.21,42.95,1.11,silver)
   if(mid)for(let j=0;j<7;j++)B(12.26,221.4+j*5.98,u,12.08,.127,1.19,steel)
 }
 if(mid)for(let i=-3;i<=3;i++)B(-21.22,5.94,8.84*i,.81,16.08,.8,white)
},[rect(-2,.04,35.5,55.18)])
// Preserve the 24 surveyed pieces of the Cities Service Building. This
// separate crown deliberately has no BIN mask. The anchor matches the
// packed base height sample, then translates to the survey's top plate.
L.pineLantern={bins:[],north:40,lon:-74.00770328597707,lat:40.70648306088493,w:86,depth:47,h:290.17,
 build(k,b,lod=0){
  const {B,R,G,mid,near}=context(k,lod)
  G(b.x,0,b.z,b.ry,()=>G(6.431,0,1.682,0,()=>{
   const cap=0xd3cbab
   B(0,260.71,0,6.14,1.29,4.63,cap)
   B(0,263,0,4.47,3.43,4.25,cap)
   R(0,264.5,0,0,267.37,0,2.17,steel,8)
   R(0,267.33,0,0,273.3,0,1.68,0xd4c38e,8)
   R(0,273.23,0,0,274.56,0,1.78,silver,8)
   R(0,274.54,0,0,280.1,0,1.14,steel,8)
   R(0,280,0,0,285.7,0,.69,silver,8)
   R(0,285.5,0,0,290.17,0,.293,white,6)
   if(mid)for(let i=0;i<8;i++){
    let x=sin(Q*.5*i),z=cos(Q*.5*i)
    R(x*2.13,264.08,z*2.13,x*1.63,274.28,z*1.63,.098,dark,5)
    R(x*1.66,274.12,z*1.66,x*.39,286.37,z*.39,.118,white,5)
    if(near)R(x*2.49,261.1,z*2.49,x*2.14,267.19,z*2.14,.126,steel,5)
   }
  }))
 }}
})()

