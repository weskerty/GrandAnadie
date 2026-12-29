// HDR daylight, depth-based contact shade, and restrained highlight bloom.
// Retain multisampled geometry for thin railings and cast-iron trim.
function streetLens(T,renderer,scene,cam,skyAccess,clearSky=false,actorLight,k){
 const g=renderer.getContext()
 if(!renderer.capabilities.isWebGL2||!g.getExtension('EXT_color_buffer_float'))return ()=>renderer.render(scene,cam)
 const depth=new T.DepthTexture(1,1,T.CityDepthType)
 const target=new T.WebGLRenderTarget(1,1,{depthTexture:depth,type:T.HalfFloatType,samples:Math.min(4,renderer.capabilities.maxSamples)})
 const view=new T.OrthographicCamera(-1,1,1,-1,0,1),pass=new T.Scene()
 const pix=new T.Vector2(),lens=new T.Vector2()
 const bounce={value:.64},day={value:1},direct={value:.91},mist={value:.00055}
 const closeLight={value:new URLSearchParams(location.search).has('flatLight')?0:1}
 const airLight={value:new URLSearchParams(location.search).has('clearAir')?0:1}
 const radiance={value:1},field=skyAccess?.reflected
 const defines=skyAccess?.solar?{SKY_ACCESS:1,LONG_SHADOWS:1}:skyAccess?{SKY_ACCESS:1}:{}
 if(field)defines.REFLECTED=1
 if(actorLight)defines.ACTOR_SUN=1
 const query=new URLSearchParams(location.search)
 const response={value:query.has('stockLens')?0:query.has('classicLight')?1:2}
 const naturalDay={value:query.has('priorDaylight')?0:1}
 const streetBounce={value:query.has('noStreetBounce')?0:1}
 const dayGlass={value:query.has('noDayGlass')?0:1}
 // Contact follows the planted heel and forefoot even in open shade.
 // The second vector pair is the horizontal direction of each shoe.
 const soleA={value:new T.Vector4(0,0,0,0)},soleB={value:new T.Vector4(0,0,0,0)}
 const shoeAxis={value:new T.Vector4()},soleCenter=new T.Vector3()
 function shoe(d,side,u){
   const foot=d.bones[d.rig.legs[side].foot]
   foot.updateWorldMatrix(true,false)
   const e=foot.matrixWorld.elements
   const yaw=d.fitted?(side<0?-.17236:.13615):0
   const a=Math.sin(yaw),b=Math.cos(yaw)
   const fx=a*e[0]+b*e[8],fz=a*e[2]+b*e[10]
   const n=Math.max(.15,Math.hypot(fx,fz))
   if(side<0){shoeAxis.value.x=fx/n;shoeAxis.value.y=fz/n}
   else{shoeAxis.value.z=fx/n;shoeAxis.value.w=fz/n}
   // The fitted shoes toe out relative to the control ankle.
   if(d.fitted)soleCenter.set(side<0?-.02015:.0213,-.0869,side<0?.05054:.05031)
   else soleCenter.set(0,-.086,.063)
   soleCenter.applyMatrix4(foot.matrixWorld)
   u.value.set(soleCenter.x,soleCenter.y,soleCenter.z,1)
 }
 // Tyre-to-ground contact follows the two measured wheel heights.
 // It remains visible in shade, independently of the moving sun pass.
 function tyreLight(b){
   const y=Math.tan(b.grade),a=.533*Math.sin(b.yaw),c=-.533*Math.cos(b.yaw)
   const fx=Math.sin(b.yaw-b.steer),fz=-Math.cos(b.yaw-b.steer)
   // The model leans about the ground line, not the axle.
   soleA.value.set(b.x-a,b.ground-.533*y,b.z-c,2)
   soleB.value.set(b.x+a+.21*(fx-a/.533),b.ground+.533*y,b.z+c+.21*(fz-c/.533),2)
   shoeAxis.value.set(a/.533,c/.533,fx,fz)
 }
 function footLight(d,car){
   const b=k?.bikeRide
   if(b?.bike&&b.caster?.source.visible&&(b.riding||!car?.active&&!d?.group?.visible)){
     tyreLight(b.bike);return
   }
   if(!d?.ready||!d.group.parent||!d.group.visible||car&&!car.boarding){
     soleA.value.w=0;return
   }
   shoe(d,-1,soleA);shoe(d,1,soleB)
 }
 const shader=new T.ShaderMaterial({defines,uniforms:{...actorLight?.uniforms,soleA,soleB,shoeAxis,response,airLight,closeLight,radiance,wallLight:{value:field?.tex},lightScale:{value:field?.scale},lightGrid:{value:field?.grid},sunCast:{value:skyAccess?.solar},liveShadow:{value:skyAccess?.shadow},direct,mist,roofMap:{value:skyAccess?.tex},roofGrid:{value:skyAccess?.grid},cameraModel:{value:cam.matrixWorld},bounce,day,source:{value:target.texture},dep:{value:depth},px:{value:pix},lens:{value:lens},nf:{value:new T.Vector2(cam.near,cam.far)}},
 vertexShader:`varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`varying vec2 st;uniform sampler2D source,dep;uniform vec2 px,lens,nf;
 uniform mat4 cameraModel;
 uniform vec4 soleA,soleB,shoeAxis;
 float tyreContact(vec3 p,vec3 origin,vec2 axis){
   vec3 q=p-origin;
   float u=dot(q.xz,axis),v=dot(q.xz,vec2(axis.y,-axis.x));
   float footprint=.81*exp(-49.*u*u-414.*v*v);
   float soft=.29*exp(-8.*u*u-17.*v*v);
   return (footprint+soft)*(1.-smoothstep(.008,.08,q.y))*(1.-smoothstep(.046,.22,-q.y));
 }
 float soleContact(vec3 p,vec3 origin,vec2 axis){
   vec3 q=p-origin;
   float across=dot(q.xz,vec2(axis.y,-axis.x));
   float along=dot(q.xz,axis);
   float plane=q.y;
   // A lifting sole casts a broader, lighter patch. The depth rejection
   // keeps the top of the shoe and vertical faces free of painted shadows.
   float above=max(-plane,0.);
   float width=1.+above*10.;
   float tight=exp(-(across*across*142.+along*along*37.)/width-17.*above);
   float soft=exp(-dot(q,q)*11.-5.*above);
   return (.68*tight+.142*soft)*(1.-smoothstep(.001,.044,plane));
 }

 uniform float streetBounce;
 uniform float closeLight,mist,airLight,response,naturalDay,day,dayGlass;
 #ifdef SKY_ACCESS
 uniform sampler2D roofMap;
 uniform vec4 roofGrid;
 uniform float bounce;
 #ifdef REFLECTED
 uniform sampler2D wallLight;
 uniform vec4 lightGrid;
 uniform float lightScale,radiance;
 vec3 indirectSun(vec3 pos,vec3 N){
   vec2 uv=(pos.xz+N.xz*2.85-lightGrid.xy)*lightGrid.zw;
   if(uv.x<.001||uv.y<.001||uv.x>.332||uv.y>.999)return vec3(0.);
   vec4 below=texture2D(wallLight,uv);
   vec4 shelf=texture2D(wallLight,uv+vec2(1./3.,0.));
   vec4 top=texture2D(wallLight,uv+vec2(2./3.,0.));
   float h=pos.y-shelf.a*100.;
   float leg=smoothstep(3.1,18.,h),high=smoothstep(18.,51.,h);
   vec3 incoming=mix(mix(below.rgb,shelf.rgb,leg),top.rgb,high);
   float warmth=clamp(mix(below.a/max(below.r,.012),top.a/max(top.r,.012),high),0.,1.);
   vec2 moment=2.*incoming.gb-incoming.rr;
   float lit=incoming.r*(.72+.23*N.y)+.68*dot(moment,N.xz);
   float received=max(0.,lit)*lightScale;
   // The first incident solar bounce tints the reflected light. The
   // prefiltered sky already accounts for the other, cooler directions.
   vec3 hue=mix(vec3(1.12,.968,.82),vec3(1.58,.83,.47),warmth);
   return hue*received*(1.-smoothstep(51.,118.,h))*smoothstep(-2.6,.15,h);
 }
 #endif
 #ifdef LONG_SHADOWS
 uniform float direct;
 uniform sampler2D sunCast;
 uniform mat4 liveShadow;
 float covered(ivec2 uv,float y){
   float depth=texelFetch(sunCast,uv,0).r;
   return smoothstep(.75,3.95,600.*depth*depth-y);
 }
 vec3 daylight(vec3 rgb,vec3 pos,vec3 n,float distanceZ){
   if(direct*day==0.||distanceZ>4560.||distanceZ<32.)return rgb;
   vec3 pp=(cameraModel*vec4(pos,1.)).xyz;
   vec2 zone=abs((liveShadow*vec4(pp,1.)).xy-.5);
   float outside=smoothstep(.485,.585,max(zone.x,zone.y));
   if(outside<=.001||pp.y< -1.)return rgb;
   vec3 N=mat3(cameraModel)*n;
   vec3 sun=vec3(-.395,1.18,.84);
   float slope=max(0.,dot(N,normalize(sun)));
   if(slope<.016)return rgb;
   vec3 point=pp+N*(.76+1.41*(1.-slope));
   vec2 offset=(point.xz-sun.xz/sun.y*point.y-roofGrid.xy)*roofGrid.zw;
   if(any(lessThan(offset,vec2(.0007)))||any(greaterThan(offset,vec2(.9993))))return rgb;
   vec2 cells=offset*vec2(textureSize(sunCast,0))-.5;
   float h=point.y+1.11;
   vec2 f=fract(cells);ivec2 s=ivec2(floor(cells));
   float shadow=mix(mix(covered(s,h),covered(s+ivec2(1,0),h),f.x),mix(covered(s+ivec2(0,1),h),covered(s+ivec2(1,1),h),f.x),f.y);
   // Light scattered between the object and the eye stays illuminated.
   float fog=1.-exp(-mist*mist*distanceZ*distanceZ);
   vec3 radiance=max(vec3(0.),rgb-vec3(.451,.597,.757)*fog);
   float sunlight=smoothstep(.012,.45,slope)*(.70+.28*slope);
   float strength=shadow*sunlight*outside*day*direct*(1.-smoothstep(2450.,4530.,distanceZ));
   return max(vec3(0.),rgb-radiance*vec3(.704,.66,.55)*strength);
 }
 #endif
 float obstruction(vec2 uv,float mip,float h,float inverseRange){
   float top=textureLod(roofMap,uv,mip).r;
   return (600.*top*top-h)*inverseRange;
 }
 // Far-field occlusion. Approximate the solid angle covered by neighbouring
 // walls. Use a perspective-independent footprint for each test. Near
 // contacts and foliage remain in the high-frequency screen-space pass.
 vec3 streetLight(vec3 rgb,vec3 pos,vec3 n,float distanceZ,float daylightMix,float envelope){
   if(distanceZ>500.||day*bounce==0.)return rgb;
   vec3 N=mat3(cameraModel)*n;
   vec3 pp=(cameraModel*vec4(pos,1.)).xyz;
   vec2 base=(pp.xz-roofGrid.xy)*roofGrid.zw;
   vec2 centre=base+N.xz*1.27*roofGrid.zw;
   float height=pp.y+1.35;
   float blocked=0.,denom=0.,local=0.,sideOcclusion=0.,sunReach=0.;
   vec2 side=vec2(.93185,.36236);
   for(int j=0;j<8;j++){
    vec2 direction=side*roofGrid.zw;
    float a=obstruction(centre+direction*6.,.18,height,1./6.);
    float b=obstruction(centre+direction*15.,.73,height,1./15.);
    float s=max(0.,max(a,b));
    s=max(s,obstruction(centre+direction*31.,1.29,height,1./31.));
    s=max(s,obstruction(centre+direction*59.,1.99,height,1./59.));
    s=max(s,obstruction(centre+direction*107.,2.61,height,1./107.));
    float weight=.08+max(0.,dot(side,N.xz)+.7*N.y);
    blocked+=weight*(s*s/(1.+s*s));
    float lateral=s*inversesqrt(1.+s*s);
    float wallBlocked=lateral*(1.27-.27*lateral);
    sideOcclusion+=weight*wallBlocked;
    sunReach+=weight*(1.-wallBlocked)*dot(side,vec3(-.395,1.18,.84).xz);
    denom+=weight;
    local+=smoothstep(.12,1.1,a);
    side=mat2(.70710678,.70710678,-.70710678,.70710678)*side;
   }
   float occlusion=blocked/max(.1,denom);
   float interior=smoothstep(5.9,7.99,local);
   float luminance=dot(rgb,vec3(.2126,.7152,.0722));
   float shade=1.-smoothstep(.1,.84,luminance);
   float control=day*bounce*(1.-smoothstep(160.,500.,distanceZ))*(1.-.84*interior);
   // Warm skylit masonry contributes a small fraction of the missing blue
   // sky. Leave the brighter direct highlights and illuminated signs intact.
   vec3 indirect=vec3(.435,.52,.64);
   vec3 loss=occlusion*(.224+.65*shade)*indirect;
   vec3 shaded=rgb*(1.-loss*control)+.002*vec3(1.51,1.08,.8)*occlusion*control;
   // The sky supplies cool light to the open side of a reveal. As
   // the view under a cornice closes, more of that light comes from
   // the pavement. Reuse the directional roof integral above. Keep
   // self-lit windows, direct sun and the darkest recesses unchanged.
   float fill=daylightMix*shade*smoothstep(.023,.145,luminance)*(1.-.76*interior);
   float underside=smoothstep(.05,.89,-N.y);
   vec3 skyLoss=mix(vec3(.088,.018,-.045),vec3(.095,.137,.187),underside);
   shaded*=1.-fill*(skyLoss+.143*occlusion);
   #ifdef REFLECTED
    if(radiance>0.&&interior<.998&&distanceZ<330.){
      vec3 incoming=indirectSun(pp,N);
      float localControl=day*radiance*(1.-smoothstep(142.,330.,distanceZ))*(1.-interior);
      // Use reflectance retained in the untonemapped receiver. Keep dark
      // reveals dark and finite. Sunlit whites receive little additional energy.
      float gain=(.67+4.84*shade)*localControl*(1.-.19*fill);
      shaded+=min(vec3(.56),rgb)*incoming*gain;
    }
   #endif
   // Integrate directional daylight using the silhouette of the street.
  // Ground receives cos(theta) solid angle, while a shop window receives
  // near-horizontal skylight first. Blend the two for cornices and stoops.
  if(envelope>0.){
    float lateral=1.-abs(N.y);
    float sky=mix(occlusion,sideOcclusion/max(denom,.1),lateral);
    vec3 tint=vec3(.95,1.,1.08);
    float dark=1.-smoothstep(.16,.82,luminance);
    float contrast=smoothstep(.007,.061,luminance);
    float reflected=sunReach/max(denom,.1);
    float close=clamp(.5+.75*reflected,.0,1.);
    float block=sky*(.197+.294*lateral)*dark*(.4+.6*contrast);
    vec3 ceiling=vec3(.119,.141,.163)*(1.-sky)*max(.0,N.y);
    vec3 lateralFill=vec3(.06,.07,.086)*lateral*(1.-sky);
    vec3 down=vec3(.06,.01,-.05)*max(-N.y,0.);
    float weight=envelope*(1.-.73*interior);
    shaded*=1.+weight*(ceiling+lateralFill+down-tint*block);
    float lightgate=smoothstep(.002,.042,luminance)*(1.-smoothstep(.22,.65,luminance));
    // Use the chromaticity of the diffuse surface. A uniform radiant
    // term on a red painted door would lift blue and wash out its colour.
    vec3 chroma=clamp(rgb/max(luminance,.011),.027,2.36);
    vec3 scatter=mix(vec3(.965,.985,1.04),vec3(1.14,1.,.897),close)*mix(vec3(1.),chroma,.82);
    shaded+=weight*scatter*lightgate*(.026+.012*close)*sky*(.47+.32*lateral);
  }
  return shaded;
 }
 #endif
 #ifdef ACTOR_SUN
 uniform sampler2D movingSun,groundLight;
 uniform mat4 actorSun;
 uniform float useMovingSun;
 // Bilinear filtering is applied to the comparison, never to the depths.
 // The ordinary sun map in this renderer uses Three's packed RGBA.
 float buildingShade(ivec2 ij,float ref){
   vec4 bytes=texelFetch(groundLight,ij,0);
   float z=dot(bytes,vec4(1./16777216.,1./65536.,1./256.,1.))*(255./256.);
   return smoothstep(.000032,.000145,ref-z);
 }
 float actorTap(ivec2 ij,float ref){
   return smoothstep(.00028,.00071,ref-RZ_F(texelFetch(movingSun,ij,0).r));
 }
 float travelingShade(vec3 rel,vec3 normal,float distanceZ){
   if(useMovingSun<=.001||distanceZ>33.)return 0.;
   vec3 p=(cameraModel*vec4(rel,1.)).xyz;
   vec3 n=mat3(cameraModel)*normal;
   float facing=dot(n,normalize(vec3(-.395,1.18,.84)));
   if(facing<.075||p.y<-.35)return 0.;
   vec3 s=(actorSun*vec4(p+n*(.018+.037*(1.-facing)),1.)).xyz;
   float edge=max(abs(s.x-.5),abs(s.y-.5));
   if(edge>.495||s.z<.02||s.z>.98)return 0.;
   vec2 pos=s.xy*vec2(textureSize(movingSun,0))-.5;
   ivec2 ij=ivec2(floor(pos));vec2 f=fract(pos);
   float hit=mix(mix(actorTap(ij,s.z),actorTap(ij+ivec2(1,0),s.z),f.x),
              mix(actorTap(ij+ivec2(0,1),s.z),actorTap(ij+ivec2(1,1),s.z),f.x),f.y);
   if(hit<.001)return 0.;
   // The actor cannot block sunlight that has already been occluded by
   // the street wall, interior ceiling or tree canopy.
   vec3 a=(liveShadow*vec4(p+n*.048,1.)).xyz;
   if(max(abs(a.x-.5),abs(a.y-.5))>.497||a.z>.999||a.z<.001)return 0.;
   vec2 loc=a.xy*vec2(textureSize(groundLight,0))-.5;
   ivec2 b=ivec2(floor(loc));vec2 u=fract(loc);
   float covered=mix(mix(buildingShade(b,a.z),buildingShade(b+ivec2(1,0),a.z),u.x),
         mix(buildingShade(b+ivec2(0,1),a.z),buildingShade(b+ivec2(1,1),a.z),u.x),u.y);
   return hit*useMovingSun*(1.-covered)*smoothstep(.086,.595,facing)
          *(1.-smoothstep(.382,.486,edge))*(1.-smoothstep(21.,31.,distanceZ));
 }
 #endif
 float depthAt(vec2 p){
  float d=RZ_F(textureLod(dep,p,0.).r);
  #ifdef USE_LOGDEPTHBUF
  return exp2(d*log2(1.+nf.y))-1.;
  #else
  return RZ_D(textureLod(dep,p,0.).r,nf.x,nf.y);
  #endif
 }
 vec3 point(vec2 p){return vec3((p*2.-1.)*lens,-1.)*depthAt(p);}
 vec3 nearVector(vec3 v,vec3 w){return abs(v.z)<abs(w.z)?v:-w;}
 float noise(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
 // The main sun map resolves four centimetres per texel at street
 // level. Follow a short ray towards it for the sill, shoe and tyre
 // contacts that fall below that grid. Reject broad depth discontinuities.
 float sunContact(vec3 p,vec3 n,float size,float jitter){
   const vec3 worldSun=vec3(-.395,1.18,.84);
   vec3 d=normalize(worldSun)*mat3(cameraModel);
   float cosLight=dot(d,n);
   if(cosLight<=.06)return 0.;
   float bias=.0013+.61*size;
   vec3 a=p+n*bias;
   float contact=0.;
   float reach=clamp(.26+size*14.,.26,1.35);
   for(int i=0;i<8;i++){
      float t=(float(i)+.54+.76*jitter)*.125;
      vec3 r=a+(size*1.34+reach*t*t)*d;
      vec2 uv=.5-.5*r.xy/(r.z*lens);
      if(max(abs(uv.x-.5),abs(uv.y-.5))>=.499||r.z>-.045)break;
      vec2 snapped=(floor(uv/px)+.5)*px;
      vec3 b=point(snapped);
      float dz=b.z-r.z;
      float hit=smoothstep(.0008,bias*1.54,dz);
      hit*=1.-smoothstep(.057+size*1.5,.116+size*2.25+.08*t,dz);
      hit*=smoothstep(bias,bias*2.77,dot(b-p,n));
      contact=max(contact,hit*(1.-t*t*.77));
   }
   return contact*smoothstep(.066,.358,cosLight);
 }
 // A narrow vertical cone resolves the pavement under a raised bench.
 // On a wall, lean out toward the opening to look for the underside of
 // a projecting lintel or awning. A flat wall behind a pedestrian fails
 // the 3-D separation test and does not cast a halo onto the figure.
 float overhead(vec3 p,vec3 up,vec3 n,float pixel,float jitter){
   float facing=dot(n,up);
   float ground=smoothstep(.42,.92,facing);
   float wall=smoothstep(-.14,.19,facing)*(1.-ground)*(1.-smoothstep(17.,38.,-p.z));
   if(ground+wall<.005)return .0;
   vec3 outward=(n-up*facing)*.424*wall;
   vec3 lateral=mix(vec3(1.,0.,0.),cross(n,up),wall);
   float coverage=0.;
   for(int i=0;i<7;i++){
     float t=(float(i)+.21+.54*jitter)*(1./7.);
     float height=.047+1.38*t*t;
     float lane=fract(.309+.382*float(i)+.57*jitter)-.5;
     vec3 q=p+(up+outward+lateral*(lane*.735))*height;
     if(q.z>-.067)continue;
     vec2 uv=.5-.5*q.xy/(q.z*lens);
     float edge=1.-smoothstep(.465,.5,max(abs(uv.x-.5),abs(uv.y-.5)));
     uv=(floor(uv/px)+.5)*px;
     vec3 v=point(uv)-p;
     float dy=dot(v,up);
     float support=smoothstep(.014+.58*pixel,.07+1.56*pixel,dy);
     float valid=(1.-smoothstep(1.31,2.25,dy))*support;
     float range=.037+.61*dy;
     vec3 plane=v-(up+outward)*dy;
     float width2=dot(plane,plane);
     float breadth=1.-smoothstep(.07*range*range,range*range+.0001,width2);
     float above=smoothstep(.017,.08,dot(n,v));
     coverage+=edge*valid*breadth*above;
   }
   return (ground+.48*wall)*coverage/(3.1+coverage);
 }
 // Each water surface encodes a signed slope in otherwise unused HDR
 // coverage. The same untonemapped scene supplies the sky, towers and
 // actual tree line. Retreat to the district's wraparound atlas outside
 // the frame, behind the rail, in spray or if the opposite bank is hidden.
 vec3 waterMirror(vec3 base,vec3 p,float wet){
   // The Pond has a much nearer, steeply profiled bank and a greener
   // bottom. Keep its mixed edge pixels out of the Reservoir branch.
   bool lake=wet>10.;
   bool pond=!lake&&cameraModel[3].z>-6030.;
   bool shore=pond||lake;
   float a=lake?12.:pond?8.:4.;
   if(abs(wet-a)>1.92)return base;
   float slope=(wet-a)/36.;
   // The Lake follows a gently varying surveyed level. Reconstruct
   // its position from the current sample instead of a horizontal plane.
   float h=lake?-(mat3(cameraModel)*p).y:cameraModel[3].y-(pond?9.501:35.003);
   if(h<.035||h>65.)return base;
   vec3 I=mat3(cameraModel)*normalize(p);
   if(I.y>=-.00005)return base;
   float dist=-h/I.y;
   vec3 D=I;
   D.y=clamp(-I.y+slope,.0001,.99);
   // Oblique wind rows split verticals with a little lateral motion.
   // Use the measured slope so crests follow the waves when panning.
   D.xz+=slope*(.194+.54*abs(I.y))*vec2(D.z,-D.x);
   vec3 offset=vec3(0.,(I.y-D.y)*dist,0.)*mat3(cameraModel);
   vec3 ray=D*mat3(cameraModel);
   if(ray.z>=-.02)return base;
   // Reproject a sample to the virtual eye. Use the newly measured
   // receiver depth to correct the initial estimate for parallax.
   float t=shore?max(dist+17.,lake?156.:81.):max(dist+110.,1380.);
   vec2 q=vec2(0.);
   float coverage=1.;
   for(int i=0;i<3;i++){
     if(!shore&&i==2)break;
     vec3 v=offset+ray*t;
     if(v.z>=-.05)return base;
     q=.5-.5*v.xy/(lens*v.z);
     float edge=max(abs(q.x-.5),abs(q.y-.5));
     if(edge>=.499)return base;
     coverage=min(coverage,1.-smoothstep(.424,.499,edge));
     float farZ=depthAt(q);
     t=(offset.z+farZ)/-ray.z;
     if(t<=dist+2.)return base;
   }
   vec4 bank=textureLod(source,q,0.);
   if(bank.a>1.08||bank.a<-.01)return base;
   coverage*=(shore?smoothstep(2.,14.,t-dist):smoothstep(6.,52.,t-dist))*(1.-smoothstep(12.,65.,h));
   // In the distance retain the narrow dark green band along the
   // far bank. Closer water reflects the bright sky more selectively.
   // The same signed normal that steers the reflection also changes
   // its intensity. Otherwise the smooth background of a clear sky
   // completely flattens the short ripples among the Reservoir birds.
   float grazing=pow(clamp(1.+I.y-.46*slope,0.,1.),5.);
   float fresnel=.078+.554*grazing;
   vec3 bottom=vec3(.021,.058,.060);
   if(shore){
     bottom=lake?vec3(.052,.082,.027):vec3(.047,.062,.024);
     fresnel=(lake?.055:.048)+(lake?.68:.628)*grazing;
     coverage*=1.-smoothstep(.168,.55,-I.y);
   }
   if(pond){
     // Through the Gapstow opening the screen ray can land on a bank
     // behind the stone. Blend towards the surveyed arch reflection at
     // the projected crossing, with a soft join over either abutment.
     vec2 across=vec2(.854477,.519490);
     vec2 surface=cameraModel[3].xz+vec2(691.33539,5395.50626)+I.xz*dist;
     float x=dot(surface,across);
     float u=(2.81*sign(x)-x)/(dot(D.xz,across)+.00001);
     float z=abs(dot(surface+u*D.xz,vec2(-across.y,across.x)));
     float mask=smoothstep(.36,2.5,u)*(1.-smoothstep(6.56,11.12,z));
     coverage*=1.-.824*mask*(1.-smoothstep(5.84,8.04,u*D.y));
   }
   vec3 tint=shore?vec3(.976,1.024,.846):vec3(.931,.983,1.012);
   vec3 col=mix(bottom,clamp(bank.rgb,vec3(0.),vec3(2.35))*tint,fresnel);
   float crest=slope/(.021+abs(slope));
   col*=1.+crest*(shore?.203:.341);
   return mix(base,col,.892*coverage);
 }
 void main(){
  vec3 c=texture2D(source,st).rgb;
  vec3 p=point(st);float z=-p.z;
  float rng=noise(gl_FragCoord.xy);
  vec2 w=vec2(px.x,0.),h=vec2(0.,px.y);
  vec3 u=nearVector(point(st+w)-p,point(st-w)-p);
  vec3 v=nearVector(point(st+h)-p,point(st-h)-p);
  vec3 n=normalize(cross(u,v));
  float wet=texture2D(source,st).a;
  if(wet>2.)c=waterMirror(c,p,wet);
  float ao=0.,cavity=0.;
  vec3 neighbour=vec3(0.);
  float pixel=2.*z*lens.y*px.y;
  float nearMix=closeLight*(1.-smoothstep(36.,106.,z));
  // Keep the cockpit at its authored exposure and fade back to the
  // existing aerial response as the street recedes into the haze.
  float daylightMix=naturalDay*day*step(1.5,response)*smoothstep(.95,2.7,z)*(1.-smoothstep(170.,380.,z));
  float envelope=streetBounce*daylightMix*(1.-smoothstep(36.,118.,z));
  #ifdef NY_DYNAMIC_SKY
    envelope*=nyDirect*(1.-.86*nyCloud)*(1.-.61*nyHaze)*(1.-nyAltitude)*(1.-nyRoom);
  #endif
  // Once the direct source disappears there is no measurable return.
  // Ease out before tracing any nearby rays on overcast and wet frames.
  envelope*=smoothstep(.008,.066,envelope)*(1.-smoothstep(1.035,1.075,wet));
  vec3 up=vec3(0.,1.,0.)*mat3(cameraModel);
  vec3 alleyReturn=vec3(0.);
  float alleyOcclusion=0.;
  float support=1.-smoothstep(4.,17.,max(abs(u.z),abs(v.z))/max(pixel,1.e-5));
  float transport=envelope*support*nearMix;
  float radius=.58+min(20.,max(0.,z-14.)*.024);
  float rad=clamp(radius/(max(.1,z)*px.y*lens.y*2.),5.,146.);
  float angle=6.28318*rng;
  vec2 d=vec2(cos(angle),sin(angle));
  vec3 glow=vec3(0.);
  float meter=0.;
  for(int i=0;i<24;i++){
   float t=(float(i)+.5)/24.;
   vec2 q=st+floor(d*(1.35+rad*t*t)+.5)*px;
   vec3 a=point(q)-p;
   float l=length(a);
   float area=max(dot(n,a)/max(l,.0001)-.079,0.)*(1.-smoothstep(.13,1.05,l*.58/radius));
   ao+=area;
   if(nearMix>0.){
     cavity+=area*(1.-smoothstep(.015,.18,l));
     if((i%3)==1){
       vec3 sourceLight=clamp(textureLod(source,q,0.).rgb,0.,32.);
       neighbour+=area*sourceLight/(1.+sourceLight*.99);
     }
   }
   // Separate from the sub-metre contact estimate, sample visible light
   // sources over the span of a sidewalk. The local 3-D window stops a
   // distant shop sign from colouring a silhouette in front of it.
   if(transport>0.&&(i%2)==1){
     float reach=min(184.,(.40+4.12*t)/max(pixel,.0001));
     vec2 offset=floor(reach*d+.5)*px;
     vec2 addr=st+offset;
     vec3 delta=point(addr)-p;
     float metres=sqrt(dot(delta,delta)+1.e-7);
     vec3 unit=delta/metres;
     float edge=1.-smoothstep(.45,.5,max(abs(addr.x-.5),abs(addr.y-.5)));
     float keep=smoothstep(.18,.51,metres)*(1.-smoothstep(1.37,5.16,metres));
     float ray=max(dot(n,unit)-.075,0.)*keep*edge;
     vec4 tex=textureLod(source,addr,0.);
     float directness=clamp(dot(unit,normalize(p)),0.,1.);
     vec3 radiance=clamp(tex.rgb,vec3(0.),vec3(3.));
     radiance=radiance/(.52+radiance);
     float skyPart=clamp(.68+.43*dot(up,unit),.19,1.);
     alleyOcclusion+=ray*skyPart;
     alleyReturn+=ray*radiance*(.65+.35*directness);
   }
   vec3 bloom=texture2D(source,st+px*d*(1.4+29.*t*t)).rgb;
   // Meter the same radiance samples as the halo. Compress each one
   // before averaging so bright signs and the sun cannot darken a block.
   float sampleY=max(0.,dot(bloom,vec3(.2126,.7152,.0722)));
   meter+=sampleY/(sampleY+.205);
   glow+=clamp(bloom-.68,0.,3.);
   d=mat2(-.73737,.67549,-.67549,-.73737)*d;
  }
  float strength=(1.-smoothstep(800.,2000.,z))*(1.-.32*smoothstep(22.,160.,z));
  // Light in alcoves comes from the coloured pavement and reveals
  // nearby, with a narrow band of deep shade at the actual join.
  vec3 raw=c;
  // Shift some broad occlusion into the short-range contact estimate.
  // The same taps resolve thin joints without a dark outline at a
  // distant depth break. Bound both at the original shadow floor.
  float contactMix=daylightMix*nearMix;
  float blocking=ao*(.156-.012*contactMix)+cavity*(.096+.092*contactMix)*nearMix;
  c*=exp(-min(1.6,blocking*strength));
  if(nearMix>0.){
    float luminance=dot(raw,vec3(.2126,.7152,.0722));
    vec3 tint=neighbour/max(vec3(.084),vec3(dot(neighbour,vec3(.2126,.7152,.0722))));
    vec3 diffuse=sqrt(clamp(raw,vec3(0.),vec3(.56)));
    float returnLight=.072-.019*contactMix*smoothstep(.22,2.75,cavity);
    c+=nearMix*returnLight*diffuse*neighbour*mix(vec3(1.),min(tint,vec3(1.7)),.16);
    #ifdef SKY_ACCESS
     if(day>.05&&luminance>.035){
       float contact=sunContact(p,n,pixel,fract(angle*.15915494));
       float weight=smoothstep(.04,.49,luminance)*(1.-smoothstep(1.4,3.6,luminance));
       c*=1.-contact*nearMix*weight*vec3(.455,.417,.358)*day;
     }
    #endif
  }
  #ifdef SKY_ACCESS
   c=streetLight(c,p,n,z,daylightMix,envelope*support);
   if(transport>0.){
     float lum=max(0.,dot(raw,vec3(.2126,.7152,.0722)));
     // Reuse the resolve's sample phase for the cone. A fixed screen
     // pattern would leave a grid of dark points around moving shoes.
     float liftShadow=overhead(p,up,n,pixel,fract(angle*.15915494));
     float gap=smoothstep(.008,.05,lum)*(1.-.68*smoothstep(.11,.33,lum));
     float shelter=liftShadow*transport*gap;
     float diffuse=smoothstep(.0009,.055,lum)*(1.-smoothstep(.20,.91,lum));
     float shade=.41+.59*diffuse;
     vec3 material=sqrt(clamp(c,vec3(0.),vec3(.64)));
     float occluded=alleyOcclusion/(1.+alleyOcclusion*.1);
     float control=transport*shade;
     c*=exp(-occluded*control*vec3(.244,.25,.271));
     vec3 bounce=alleyReturn/(1.+.38*alleyReturn);
     c+=.143*control*material*bounce*vec3(1.12,1.04,.94);
     c*=1.-shelter*vec3(.73,.803,.91);
   }
   #ifdef LONG_SHADOWS
   c=daylight(c,p,n,z);
   #endif
  #endif
  // In very clear air there is still a finite clipping shell. Leave
  // rays to the opposite shore unobscured until the final band.
  float visibility=1.-smoothstep(.00009,.00025,mist);
  float horizon=smoothstep(3180.+1320.*visibility,6440.,z)*(1.-step(nf.y-5.,z));
  // The far clipping shell and sky meet at one radiance. Without
  // matching these the last few towers turn white against blue haze.
  vec3 air=vec3(.74,.893,1.12);
  ${clearSky?`
  if(horizon>.0){
   vec3 ray=mat3(cameraModel)*normalize(p);
   float shine=clamp(dot(normalize(vec3(-.395,1.18,.84)),ray),0.,1.);
   vec3 azure=mix(vec3(.308,.586,1.251),vec3(.043,.243,.724),smoothstep(-.038,.302,ray.y));
   air=mix(vec3(.803,.958,1.204),azure,.946*(1.-.82*smoothstep(.2,.91,shine)));
  }`:''}
  #ifdef ACTOR_SUN
   float movingShade=travelingShade(p,n,z);
   c*=1.-movingShade*vec3(.633,.581,.5);
   #endif
   c=mix(c,air,horizon*.978);
   if(soleA.w>.5&&z<11.){
     vec3 pp=(cameraModel*vec4(p,1.)).xyz;
     vec3 centre=pp-.5*(soleA.xyz+soleB.xyz);
     if(soleA.w>1.5&&dot(centre,centre)<3.31){
       float across=dot(centre.xz,vec2(shoeAxis.y,-shoeAxis.x));
       float bike=tyreContact(pp,soleA.xyz,shoeAxis.xy)+tyreContact(pp,soleB.xyz,shoeAxis.zw);
       float body=.26*exp(-1.77*dot(centre.xz,centre.xz)-3.9*across*across-28.*centre.y*centre.y);
       float contactFacing=smoothstep(.22,.82,(mat3(cameraModel)*n).y);
       c*=1.-contactFacing*min(.87,bike+body);
     }else if(soleA.w<1.5&&dot(centre,centre)<1.44){
       float facing=smoothstep(.19,.77,(mat3(cameraModel)*n).y);
       float l=soleContact(pp,soleA.xyz,shoeAxis.xy);
       float r=soleContact(pp,soleB.xyz,shoeAxis.zw);
       c*=1.-min(.81,l+r)*facing*(1.-smoothstep(8.,11.,z));
     }
   }
  #ifdef LONG_SHADOWS
   // Single scatter along the sightline between the viewer and the street.
   // The baked height field already stores distance along the sun ray.
   float atmosphere=airLight*day*smoothstep(.000064,.00017,mist)*(1.-smoothstep(1760.,4390.,z));
   if(atmosphere>.01&&z>5.){
     vec3 sun=vec3(-.395,1.18,.84);
     vec3 delta=mat3(cameraModel)*p;
     vec3 ray=normalize(delta);
     float facing=max(dot(ray,normalize(sun)),0.);
     float span=length(p),lit=0.;
     vec3 here=cameraModel[3].xyz;
     vec3 travel=ray*min(span,330.);
     for(int i=0;i<5;i++){
       vec3 q=here+travel*((float(i)+.22+.56*rng)*.2);
       vec2 uv=(q.xz-sun.xz/sun.y*q.y-roofGrid.xy)*roofGrid.zw;
       float h=textureLod(sunCast,uv,0.).r;
       lit+=.2*smoothstep(-3.,3.4,q.y-600.*h*h);
     }
     float heightFade=1.-.82*smoothstep(53.,214.,here.y);
     float extinction=heightFade*span/(span+334.)*atmosphere*smoothstep(6.,24.,span);
     float elevation=1.-.84*smoothstep(.11,.66,ray.y);
     float scattered=(.012+lit*(.043+.143*pow(facing,4.)))*extinction*elevation;
     vec3 vapor=mix(vec3(.446,.609,.838),vec3(.965,.844,.676),pow(facing,3.));
     c=mix(c,vapor,scattered);
   }
  #endif
  c+=glow*(.0048-.00154*daylightMix);
  float y=dot(c,vec3(.2126,.7152,.0722));
  if(response>.5){
   // Local contrast in linear light before the filmic shoulder. Hold
   // cloud and limestone highlights while opening detail under foliage
   // and in the shade cast across the avenues.
   float shade=1.-smoothstep(.074,.52,y);
   float ref=meter*(1./24.);
   float local=max(y,0.)/(max(y,0.)+.205);
   float adapt=clamp((.438-ref)*.49,-.082,.164);
   float contour=clamp((local-ref)*.29,-.114,.095);
   float middle=smoothstep(.014,.086,y)*(1.-smoothstep(.48,1.29,y));
   float foliage=clamp((c.g-max(c.r,c.b))/(.07+max(y,0.)),0.,.27);
   vec3 tint=mix(vec3(1.028,1.005,.97),vec3(.975,1.007,1.055),shade);
   vec3 printColor=mix(vec3(y),c,.928)*tint;
   printColor+=vec3(.004,.006,.009)*shade;
   printColor*=1.015+middle*.061+shade*.068+adapt+contour;
   printColor.r+=y*foliage*.095;
   c=printColor;
  }else{
   float shade=1.-smoothstep(.12,.83,y);
   c*=mix(vec3(1.032,1.001,.951),vec3(.927,.997,1.059),shade);
   c=mix(vec3(y),c,.878);
   c+=vec3(.0038,.0054,.0071)*shade;
  }
  // Use the existing linear meter for exposure. The shoulder rolls off
  // the bright stone while the shade keeps some reflected sky colour.
  if(response>1.5){
    vec3 ray=mat3(cameraModel)*normalize(p);
    float mu=max(dot(ray,normalize(vec3(-.395,1.18,.84))),0.);
    float aerialLight=day*airLight*(1.-smoothstep(1700.,3750.,z));
    float offset=mu*mu;
    float front=offset*offset;
    float aerial=aerialLight*smoothstep(8.,28.,z)*z/(z+288.);
    vec3 ambient=mix(vec3(.44,.642,.90),vec3(.993,.847,.717),offset*mu);
    float lift=(.067+.099*front)*aerial*(1.-smoothstep(.11,.68,ray.y));
    c=mix(c,ambient,lift);
    float light=max(0.,dot(c,vec3(.2126,.7152,.0722)));
    // Delay the warm part of the curve until the stone is sunlit.
    // The first colour transform has already tinted the midtones.
    float energy=smoothstep(.046+.028*daylightMix,.387+.103*daylightMix,light);
    float shade=1.-smoothstep(.007,.129,light);
    float warm=clamp((c.r-c.b)/(.056+light),0.,1.);
    float leaf=clamp((c.g-max(c.r,c.b))/(.041+light),0.,.38);
    vec3 balance=mix(vec3(.895,1.,1.065),vec3(1.062,1.002,.916),energy);
    c*=mix(vec3(1.),balance,(1.-.84*smoothstep(.68,2.32,light))*(1.-.32*warm));
    c.r+=leaf*light*.386;
    c.g-=leaf*light*.141;
    c=mix(vec3(dot(c,vec3(.2126,.7152,.0722))),c,1.081-.131*warm-.199*leaf);
    float density=.825+.270*(1.-shade)+.063*energy;
    float exposure=clamp(.151*(.57-meter/24.),-.072,.092);
    c*=mix(density,.966,smoothstep(.59,1.56,light))+exposure;
    // A shared luminance shoulder retains the hue of lit signs and
    // warm lanterns. Ease into it above diffuse white, before ACES.
    float excess=max(0.,light-.81);
    c*=1.-daylightMix*.77*excess*excess/((excess+.78)*(excess+1.42));
    c+=vec3(.0007,.001,.0016)*shade+glow*.0011;
    // A sunlit street seen through glass. The bright footprint and
    // local response come from the 24 existing meter samples. Light
    // from bright stone and sky bleeds into backlit edges, while a
    // wall in uniform shade keeps ink-black lettering. Preserve the
    // dashboard, sky, sunset, fog and wet neon at their own exposure.
    #ifdef NY_DYNAMIC_SKY
      float sunPass=nyDay*nyDirect*(1.-.86*nyCloud)*(1.-.66*nyHaze);
      float altitude=nyAltitude;
    #else
      float sunPass=day;
      float altitude=0.;
    #endif
    // Late bounce arrives after the directly illuminated highlights
    // have rolled off. Treat horizontal and vertical fill separately.
    float daylightEnvelope=streetBounce*sunPass*dayGlass*naturalDay*(1.-altitude);
    #ifdef NY_DYNAMIC_SKY
      daylightEnvelope*=1.-nyRoom;
    #endif
    float path=daylightEnvelope*smoothstep(.96,2.84,z)*(1.-smoothstep(232.,620.,z));
    if(path>.0){
      float lum=max(.0,dot(c,vec3(.2126,.7152,.0722)));
      float wall=1.-abs(dot(n,up));
      float ground=smoothstep(.52,.9,dot(n,up));
      float shade=1.-smoothstep(.037,.24,lum);
      float border=1.-smoothstep(.32,.98,lum);
      float surface=support*(1.-smoothstep(1.05,1.1,wet));
      float canyon=surface*wall*shade;
      float black=smoothstep(.006,.049,lum);
      vec3 bleed=vec3(.92,.947,1.03)*(.013*shade+.011*front);
      float body=surface*ground*black*(1.-shade)*border;
      vec3 wash=vec3(.974,.968,.98)-vec3(.21,.19,.18)*body;
      vec3 warm=vec3(.061,.032,-.004)*(surface*.76+.24)*shade*border;
      vec3 soft=vec3(.0025,.0028,.0034)*shade;
      vec3 local=c*(wash+warm);
      vec3 chroma=clamp(c/max(lum,.01),.03,2.22);
      local+=bleed*(.32+.28*canyon)*border*black*mix(vec3(1.),chroma,.74);
      local-=min(.28*c,soft);
      vec3 airHue=mix(vec3(.433,.592,.717),vec3(.848,.811,.753),front);
      float airDepth=smoothstep(7.,56.,z)*z/(z+210.)*(.022+.052*front);
      float scattering=(1.-smoothstep(.19,.64,ray.y))*airDepth*(1.-.74*smoothstep(.125,.62,lum));
      c=mix(c,mix(local,airHue,scattering),path);
    }
    float film=naturalDay*dayGlass*sunPass*(1.-.61*altitude)*smoothstep(1.13,3.58,z)*(1.-smoothstep(2120.,5580.,z));
    if(film>.0005){
      vec3 positive=max(c,vec3(0.));
      float value=dot(positive,vec3(.2126,.7152,.0722));
      float directLight=smoothstep(.087,.605,value);
      float shadow=1.-smoothstep(.026,.29,value);
      float reflected=clamp(meter/24.-max(0.,y)/(max(0.,y)+.205),0.,.60);
      // Background light in the atmosphere is strongest in the sun
      // direction. The distance weight is in metres and continuous as
      // the camera moves up the avenue or lifts off a rooftop.
      float distanceAir=smoothstep(9.,55.,z)*z/(z+215.)*(1.-smoothstep(.29,.9,ray.y));
      float vapor=distanceAir*(.030+.041*front)*mix(1.,.71,altitude);
      vec3 skylight=mix(vec3(.413,.503,.649),vec3(.846,.712,.544),front);
      // Ease the blue cast in deep shadows. Daylit edges keep a warm,
      // broad shoulder independent of whether the surface is stone or skin.
      vec3 glass=positive*mix(vec3(1.112,1.041,.983),vec3(1.088,1.041,1.008),directLight);
      glass+=shadow*(vec3(.0022,.0017,.0018)+reflected*vec3(.014,.012,.011));
      glass+=.00094*glow*(.62+.38*shadow);
      glass=mix(glass,skylight,vapor);
      float grey=dot(glass,vec3(.2126,.7152,.0722));
      glass=mix(vec3(grey),glass,.981-.036*shadow-.051*distanceAir);
      c=mix(c,glass,film);
    }
  }
  vec2 uv=st-.5;
  c*=1.0-.336*dot(uv,uv);
  gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  gl_FragColor.rgb+=(rng-.5)*.012;
 }`})
 shader.uniforms.streetBounce=streetBounce
 shader.uniforms.naturalDay=naturalDay
 shader.uniforms.dayGlass=dayGlass
 // The same linear colour and history pass serve all times and weather.
 k?.daylight?.installLens?.(shader)
 k?.night?.lens?.(shader)
 k?.weather?.installLens?.(shader)
 pass.add(new T.Mesh(new T.PlaneGeometry(2,2),shader))
 const smooth=!new URLSearchParams(location.search).has('singleFrame')&&window.CitySteady?.(T,renderer,scene,cam,view,shader,target)
 // Compile the same linear render-target programs used during the walk.
 // Preparing the default framebuffer versions first doubles shader work.
 const draw=(realtime=false)=>{
  const {width,height}=renderer.domElement
  if(width!==target.width||height!==target.height){target.setSize(width,height);pix.set(1/width,1/height)}
  mist.value=scene.fog?.density||0
  lens.set(cam.projectionMatrixInverse.elements[0],cam.projectionMatrixInverse.elements[5])
  actorLight?.draw()
  if(smooth&&realtime===true&&smooth.value&&smooth.draw())return
  if(smooth)smooth.reset()
  renderer.setRenderTarget(target);renderer.render(scene,cam);renderer.setRenderTarget(null);renderer.render(pass,view)
 }
 draw.streetBounce=streetBounce
 draw.response=response;draw.naturalDay=naturalDay;draw.dayGlass=dayGlass;draw.airLight=airLight;draw.closeLight=closeLight;draw.radiance=radiance;draw.bounce=bounce;draw.day=day;draw.direct=direct
 draw.target=target;draw.smooth=smooth;draw.footLight=footLight
 draw.prepare=(issue=renderer.compileAsync.bind(renderer))=>Promise.all([issue(pass,view),smooth&&smooth.prepare(issue)])
 return draw
}
