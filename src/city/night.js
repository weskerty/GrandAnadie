'use strict'
// Apartment, office and street lighting. The architecture's own glazing
// masks admit the light. Opaque stone, sashes and blind walls stay solid.
;(()=>{
const clockGLSL=`
#ifndef CITY_LIGHT_CLOCK
#define CITY_LIGHT_CLOCK
uniform vec4 nxCycle; // light switch, lost daylight, homes, offices
uniform vec4 nxRetail; // late trading, street lights, rain, lens compensation
#endif
`
const scheduleGLSL=clockGLSL+`
#ifndef CITY_INTERIOR
#define CITY_INTERIOR

// One address per lot, followed by a floor, a tenant and finally the
// individual fixture. Keep coordinates small and quantized before hashing.
vec3 nxChoice(vec3 p){
  p=fract(mod(p,1024.)*vec3(.1031,.1030,.0973));
  p+=dot(p,p.yxz+33.33);
  return fract((p.xxy+p.yxx)*p.zyx);
}
vec3 nxOutside(vec3 c){
  // Some panes carry a painted or analytic opposite elevation. Preserve
  // its angular response and silhouettes, without leaking a daytime sky.
  return mix(c,min(c,vec3(.006,.011,.019)+c*vec3(.041,.052,.075)),nxCycle.y);
}
// Fraction of one projected pixel covered by a repeated window opening.
// Each axis integrates the actual glazing width, even for a whole floor
// narrower than one pixel.
vec2 nxOpening(vec2 cell,vec2 span,vec2 footprint){
  vec2 pixel=max(footprint,vec2(.002));
  vec2 a=cell-.5+.5*(span-pixel),b=a+pixel;
  return clamp(((floor(b)-floor(a))*span+min(fract(b),span)-min(fract(a),span))/pixel,.0,1.);
}
vec3 nxTenancy(vec2 cell,float address,float office,vec2 footprint){
  if(nxCycle.x<=.0)return vec3(0.);
  vec2 id=floor(cell);
  float seed=mod(floor(address+.5),1024.);
  vec3 lot=nxChoice(vec3(seed,47.,82.));
  vec3 level=nxChoice(vec3(seed,id.y,13.));
  float span=mix(1.+floor(2.83*lot.r),2.+floor(lot.r*9.1),office);
  vec3 tenant=nxChoice(vec3(floor((id.x+floor(level.z*span))/span),id.y,seed+14.));
  vec3 fixture=nxChoice(vec3(id,seed+199.));

  // Consecutive illuminated offices tend to share colour temperature
  // and closing time. A home can have a dark room next to a lit one.
  float hours=mix(nxCycle.z,nxCycle.w,office)+(.5-lot.g)*mix(.295,.423,office);
  float occupants=hours+(.5-level.x)*mix(.244,.39+.685*lot.r,office);
  float cutoff=tenant.x+(fixture.z-.5)*mix(.59,.231,office);
  float open=smoothstep(-.037,.031,occupants-cutoff);
  float light=open*(.353+.673*tenant.y+.244*fixture.y);

  // Across the water a pixel can cover several windows. Preserve the
  // wider rhythms of office banks and double floors at this scale.
  // Fade each variation to the mean over its projected boundary, so
  // distant façades hold still while panning or changing altitude.
  float across=smoothstep(.56,2.58,footprint.x);
  float along=smoothstep(.38,1.27,footprint.y);
  float merge=max(across,along);
  float temp=mix(tenant.z,level.z,.19+.53*office);
  float shade=level.y*.48+tenant.z*.34+fixture.x*.18;
  if(merge>.0){
    vec2 size=vec2(mix(4.,5.,office),2.)+floor(lot.xy*vec2(5.7,1.96));
    vec2 group=(cell+floor(11.*lot.zy))/size;
    vec2 fw=max(footprint/size,vec2(.001));
    vec2 edge=.5-abs(fract(group)-.5);
    vec2 keep=smoothstep(vec2(.0),.52*fw,edge)*(1.-smoothstep(vec2(.61),vec2(1.68),fw));
    vec3 bank=nxChoice(vec3(floor(group),seed+463.));
    vec3 floors=nxChoice(vec3(floor(group.y),seed+75.,188.));
    float degree=keep.x*keep.y;
    float variation=(bank.r-.5)*1.934*degree+(floors.y-.5)*1.311*keep.y*along;
    float expected=.79*clamp(mix(occupants,hours,along),.0,1.)*max(.034,1.+variation);
    light=mix(light,expected,merge);
    temp=mix(temp,.46+(bank.z-.5)*degree*.63,merge);
    shade=mix(shade,.5+(bank.g-.5)*degree*.59,merge);
  }
  // An entire tower often shares its choice of lamp, low-E coating,
  // and shade control system. Keep that cast all the way to the horizon,
  // with warmer desks and the occasional blue TV behind the glass.
  vec3 home=mix(vec3(1.,.328,.103),vec3(1.,.834,.599),temp);
  home=mix(home,vec3(.398,.647,1.),smoothstep(.859,.947,temp));
  home*=mix(vec3(1.05,.894,.697),vec3(.881,1.,1.24),lot.z);
  vec3 work=mix(vec3(1.,.487,.229),vec3(1.,.836,.681),smoothstep(.055,.42,lot.z));
  work=mix(work,vec3(.475,.747,1.),smoothstep(.415,.826,lot.z));
  work=mix(work,vec3(.562,.916,.783),smoothstep(.842,.991,lot.z));
  work=mix(work,mix(vec3(1.,.537,.216),vec3(.478,.815,1.),temp),.233);
  float screen=smoothstep(.581,.804,shade+(.5-lot.g)*.397);
  vec3 tone=mix(home,work,office);
  tone*=mix(vec3(1.),vec3(.498,.424,.347),screen*mix(.55,1.,office));
  light*=.818+.435*fract(lot.x*4.71);
  float switchOn=smoothstep(.014+mix(tenant.z,lot.z,merge)*.17,.776+lot.b*.21,nxCycle.x);
  return tone*light*switchOn*mix(.76,.611,office);
}
vec3 nxInterior(vec3 room,vec2 st,vec2 cell,float address,float office,
                vec2 footprint,float fresnel){
  if(nxCycle.x<=0.&&nxCycle.y<=0.)return room;
  vec3 fixture=nxTenancy(cell,address,office,footprint);
  vec3 dim=nxOutside(room)*.85;
  vec3 interior=mix(room,dim,nxCycle.y);
  if(max(fixture.r,fixture.b)<=.0)return interior;
  vec2 q=st-.5;
  float vignette=.91+q.y*.24-.39*dot(q,q);
  float tone=dot(room,vec3(.255,.666,.079));
  // An existing parallax painting also functions as a transmission
  // and occlusion mask for its curtains, shades, plants and furniture.
  vec3 textureLight=(room*.72+tone*.28)/(.064+.51*tone);
  float fade=smoothstep(.092,.83,max(footprint.x,footprint.y));
  vec3 bounce=mix(textureLight+.061,vec3(.822),fade);
  return interior+fixture*bounce*vignette*(1.-.487*fresnel);
}
vec3 nxDisplay(vec3 room,float seed,float cool){
  if(nxCycle.x<=.0)return room;
  float closing=nxChoice(vec3(floor(seed+.5),31.,7.)).x;
  float open=smoothstep(-.047,.061,nxRetail.x-closing);
  vec3 bulb=mix(vec3(1.33,1.053,.761),vec3(.931,1.17,1.28),cool);
  float hot=max(room.r,max(room.g,room.b));
  vec3 lit=room*bulb*(1.03+.44*smoothstep(.19,.936,hot));
  return mix(room,lit*(.204+.842*open),nxCycle.x);
}
#endif // CITY_INTERIOR
`
const recessGLSL=`
// Hand-modelled windows without a painted room. Intersect a shallow
// interior box in pane space. Looking up from the street reveals its
// ceiling, not a view-independent picture of the opposite wall.
vec3 nxRecess(vec3 pane,vec3 N,vec3 V,float office,float fres,vec2 pixel){
  if(pane.z<.5||nxCycle.x<=0.)return vec3(0.);
  vec3 lamp=nxTenancy(pane.xy,pane.z,office,pixel);
  if(max(lamp.x,lamp.b)<=0.)return vec3(0.);
  float footprint=max(pixel.x,pixel.y);
  float detail=1.-smoothstep(.052,.29,footprint);
  float gain=.547;
  if(detail>0.){
    vec2 st=fract(pane.xy);
    // The suite number is constant across all four corners. Quantize
    // again after interpolation before hashing the blinds and fixtures.
    vec3 options=nxChoice(vec3(floor(pane.xy),floor(pane.z+.5)+77.));
    vec3 D=vec3(-dot(V,vec3(N.z,0.,-N.x)),-V.y,abs(dot(N,V)));
    vec2 farWall=mix(vec2(-.413,-.238),vec2(1.413,1.124),step(vec2(0.),D.xy));
    vec3 t=abs(vec3(farWall-st,1.45))/max(abs(D),vec3(.0001));
    float depth=min(t.x,min(t.y,t.z));
    vec3 at=vec3(st,0.)+depth*D;
    float roof=step(t.y,min(t.x,t.z))*step(.0,D.y);
    float ceiling=.851+.34*at.z;
    float aa=.007+footprint*1.31;
    vec2 ceilingTile=abs(fract(at.xz*vec2(.97,1.57)+options.xz)-.5);
    float fixture=smoothstep(.243-aa,.243+aa,.5-ceilingTile.x)*
                  smoothstep(.426-aa,.426+aa,.5-ceilingTile.y);
    ceiling+=fixture*(1.05+office*1.47);
    float wall=.366+.31*at.y+.139*options.y;
    float cupboard=smoothstep(.244-aa,.254+aa,.5-abs(fract(at.x*1.8+options.x)-.5));
    wall*=1.-cupboard*step(at.y,options.z*.77)*.61;
    float room=mix(wall,ceiling,roof);
    float blind=smoothstep(.905-aa,.925+aa,st.y+max(.0,options.y-.436)*1.43);
    float slats=cos(st.y*94.)*(1.-smoothstep(.006,.034,pixel.y));
    float glow=mix(room,.297+options.x*.129+.062*slats,blind);
    vec2 edge=min(st,1.-st);
    gain=mix(gain,glow*(.65+.35*smoothstep(.0,.111,min(edge.x,edge.y))),detail);
  }
  return lamp*gain*(1.-.537*fres);
}
`

// A 384 m moving square. The first 96 rows hold four light indices per
// ground cell. Each remaining pair of texels is an emitter in world space.
// One sampler serves the lens, lighter ground shader and weather effects.
const cells=96,step=4,rows=32,maximum=cells*rows/2-1
const glsl=clockGLSL+`
#ifndef CITY_NIGHT
#define CITY_NIGHT
uniform highp sampler2D nxSources;
uniform vec2 nxOrigin;
vec4 nxCell(vec3 p){
  vec2 relative=(p.xz-nxOrigin)*.25;
  if(nxRetail.y<=.0||any(lessThan(relative,vec2(0.)))||
     any(greaterThanEqual(relative,vec2(96.))))return vec4(0.);
  return texelFetch(nxSources,ivec2(relative),0);
}
void nxRead(int id,out vec4 site,out vec4 tint){
  ivec2 at=ivec2((id%48)*2,96+id/48);
  site=texelFetch(nxSources,at,0);
  tint=texelFetch(nxSources,at+ivec2(1,0),0);
  // As stores close, let the aggregate spill fall with the display lights.
  // Theatres, signals, billboards and public lamps keep their own hours.
  if(tint.w==1.)tint.rgb*=.402+.618*nxRetail.x;
}
float nxFade(vec2 p){
  vec2 e=abs(p-nxOrigin-vec2(192.));
  return (1.-smoothstep(145.,186.,max(e.x,e.y)))*nxRetail.y;
}
float nxPanelMask(vec3 L,float kind){
  // A screen lights only its front hemisphere. The fourth tint channel
  // stores its azimuth, preserving the two-texel emitter record.
  if(kind> -3.)return 1.;
  float angle=kind+8.;
  return smoothstep(-.037,.477,-dot(L.xz,vec2(sin(angle),cos(angle))));
}
vec3 nxDiffuse(vec4 ids,vec3 p,vec3 normal){
  vec3 light=vec3(0.);
  for(int i=0;i<4;i++){
    int id=int(ids[i]);
    if(id==0)break;
    vec4 site,tint;nxRead(id,site,tint);
    vec3 q=site.xyz-p;
    float d2=dot(q,q);
    float cut=max(0.,1.-d2/(site.w*site.w));
    vec3 L=q*inversesqrt(max(.04,d2));
    bool street=tint.w>2.5;
    float reach=street?smoothstep(-.035,.519,L.y):nxPanelMask(L,tint.w);
    float energy=reach*cut*cut/(d2+(street?7.4:2.41));
    #ifdef CITY_CONTACT
      // First angular moment of the incoming light at torso height.
      // Only lamps above the body can cast it onto the ground. Summing
      // directions before normalising makes opposing lights cancel.
      float key=dot(tint.rgb,vec3(.257,.628,.115))*energy;
      light+=L*(key*smoothstep(.064,.583,L.y));
    #else
      float face=.132+.868*max(0.,dot(normal,L));
      light+=tint.rgb*(face*energy);
    #endif
  }
  return light;
}
vec3 nightAir(vec3 p){
  return nxDiffuse(nxCell(p),p,vec3(0.,.79,0.))*nxFade(p.xz);
}
vec3 nxGloss(vec4 ids,vec3 p,vec3 reflectedRay,float roughness){
  vec3 response=vec3(0.);
  vec2 across=vec2(reflectedRay.z,-reflectedRay.x);
  across*=inversesqrt(max(dot(across,across),.0001));
  float spread=max(.024,roughness);
  for(int i=0;i<4;i++){
    int id=int(ids[i]);
    if(id==0)break;
    vec4 site,tint;nxRead(id,site,tint);
    vec3 q=site.xyz-p;
    float d2=dot(q,q);
    float cut=max(.0,1.-d2/(site.w*site.w));
    vec3 L=q*inversesqrt(max(.04,d2));
    float horizontal=dot(L.xz,across);
    float angle=max(.0,1.-dot(L,reflectedRay));
    float width=spread+(tint.w>2.5?.028:.074);
    float lobe=width*width/(width*width+.479*angle+horizontal*horizontal*5.12);
    float fall=cut*cut/(d2*.19+(tint.w>2.5?4.7:1.48));
    response+=tint.rgb*(lobe*lobe*fall*smoothstep(.0,.43,L.y)*nxPanelMask(L,tint.w));
  }
  return response;
}
// Two dense frontages can choose different lights either side of a
// grid edge. Interpolate the incident radiance there. Interpolating
// positions instead would drag a specular streak across the road.
vec3 nxFootprint(vec3 p,vec3 direction,float roughness){
  float fade=nxFade(p.xz);
  if(fade<=.0)return vec3(0.);
  vec2 cell=(p.xz-nxOrigin)*.25;
  ivec2 ij=ivec2(cell);
  vec2 offset=fract(cell)-.5;
  vec2 blend=smoothstep(vec2(.216),vec2(.784),abs(offset));
  ivec2 delta=ivec2(sign(offset));
  vec4 center=vec4(0.);
  vec3 primary=vec3(0.),light=vec3(0.);
  for(int j=0;j<4;j++){
    ivec2 corner=ivec2(j&1,j>>1);
    vec2 w=mix(1.-blend,blend,vec2(corner));
    float weight=w.x*w.y;
    if(weight==.0)continue;
    vec4 ids=texelFetch(nxSources,ij+delta*corner,0);
    if(ids.x==.0)continue;
    if(j>0&&all(equal(center,ids))){
      light+=primary*weight;
      continue;
    }
    vec3 tap=roughness<.0?nxDiffuse(ids,p,direction):nxGloss(ids,p,direction,roughness);
    if(j==0){center=ids;primary=tap;}
    light+=tap*weight;
  }
  return light*fade;
}
vec3 nxIncident(vec3 p,vec3 normal){
  return nxFootprint(p,normal,-1.);
}
vec3 nightReflection(vec3 p,vec3 reflectedRay,float roughness){
  return nxFootprint(p,reflectedRay,roughness);
}
#endif
`

function halos(k){
 const T=k.T,g=new T.InstancedBufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3))
 g.setIndex([0,1,2,0,2,3])
 const sources=new T.InstancedBufferAttribute(new Float32Array(maximum*4),4)
 const colors=new T.InstancedBufferAttribute(new Float32Array(maximum*3),3)
 g.setAttribute('nxLamp',sources);g.setAttribute('nxTint',colors)
 const mat=new T.ShaderMaterial({
   name:'Streetlamp diffusion',transparent:true,depthWrite:false,
   blending:T.CustomBlending,blendEquation:T.AddEquation,
   blendSrc:T.OneFactor,blendDst:T.OneFactor,
   // The lens stores a surface code in alpha. A halo cannot alter it.
   blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,
   uniforms:{nxGlow:{value:new T.Vector3()}},
   vertexShader:`
    #include <common>
    #include <logdepthbuf_pars_vertex>
    attribute vec4 nxLamp;
    attribute vec3 nxTint;
    varying vec2 disc;
    varying vec4 light;
    void main(){
      vec4 view=viewMatrix*vec4(nxLamp.xyz,1.);
      float size=abs(nxLamp.w);
      bool beacon=nxLamp.w>=5.,strand=nxLamp.w<=-5.;
      bool street=nxLamp.w>0.&&!beacon;
      float height=cameraPosition.y-nxLamp.y;
      float fade=street?1.-smoothstep(-.45,1.1,height):1.;
      fade*=smoothstep(.12,1.1,-view.z)*(1.-smoothstep(128.,190.,-view.z));
      light=vec4(nxTint*fade,street?1.:0.);
      if(beacon){
        size=max(1.04,-view.z*.0087/projectionMatrix[1][1]);
        float fade=smoothstep(.8,2.4,-view.z)*(1.-smoothstep(1320.,5800.,-view.z));
        light=vec4(nxTint*fade,2.+fract(nxLamp.x*.061+nxLamp.z*.013));
      }
       if(strand){
         size=max(.314,-view.z*.00618/projectionMatrix[1][1]);
        float tail=1.-smoothstep(675.,3170.,-view.z);
        light=vec4(nxTint*tail*smoothstep(.17,.81,-view.z),-1.);
         // Beyond the moving near field, keep the bridge's promenade
         // lanterns distinct from the cooler suspension lamps above.
         if(nxLamp.w< -5.25){
           size=max(.376,-view.z*.00541/projectionMatrix[1][1]);
           light=vec4(nxTint*tail*smoothstep(123.,184.,-view.z),-1.);
         }
         if(nxLamp.w<=-6.){
           size=max(5.06,-view.z*.0143/projectionMatrix[1][1]);
           light=vec4(nxTint*(1.-smoothstep(1450.,5900.,-view.z))*smoothstep(1.2,4.5,-view.z),-2.);
         }
      }
      disc=position.xy;
      // Remain just ahead of the diffuser and behind solid foreground
      // objects. Use projected area, independent of resolution or FOV.
      view.xyz-=normalize(view.xyz)*min(beacon?.724:.187,max(0.,-view.z*.048));
      view.xy+=position.xy*size;
      gl_Position=projectionMatrix*view;
      #include <logdepthbuf_vertex>
    }
   `,
   fragmentShader:`
    #include <common>
    #include <logdepthbuf_pars_fragment>
    uniform vec3 nxGlow;
    varying vec2 disc;
    varying vec4 light;
    void main(){
      #include <logdepthbuf_fragment>
      float r2=dot(disc,disc);
      float edge=max(0.,1.-r2);
      float halo=(.079+.132*nxGlow.y)*edge*edge/(1.+47.*r2);
      float spread=.247/(1.+353.*r2);
      vec2 bulb=disc*vec2(1.,mix(1.,2.32,light.w));
      float core=exp2(-467.*dot(bulb,bulb));
      float streak=.114*exp2(-abs(disc.y)*167.-abs(disc.x)*11.);
      vec3 C=light.rgb*(halo+spread+2.61*core+streak)*nxGlow.x*edge;
      if(light.w>1.5){
        float pulse=smoothstep(.11,.931,cos(nxGlow.z*3.55+light.w*6.283));
        C=light.rgb*(.368+.632*pulse)*exp2(-8.61*r2)*nxGlow.x*edge;
      }
       if(light.w<-.5)C=light.rgb*(1.51*exp2(-24.1*r2)+.408*exp2(-8.43*r2)+.031*edge)*nxGlow.x*edge;
       if(light.w<-1.5)C=light.rgb*(exp2(-28.*r2)+(.121+.148*nxGlow.y)*edge)*nxGlow.x*edge;
      gl_FragColor=vec4(C,0.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }
   `
 })
 const mesh=new T.Mesh(g,mat)
 mesh.name='Streetlight lenses'
 mesh.frustumCulled=false;mesh.matrixAutoUpdate=false
 mesh.renderOrder=6;mesh.visible=false;g.instanceCount=0
 k.scene.add(mesh)
 return {mesh,g,sources,colors,glow:mat.uniforms.nxGlow.value}
}

const kinds={
 // kind, influence radius, incident power, signed halo half-width
 lamp:[3,22.4,36.,3.23],globe:[2,16.2,13.6,-2.53],lantern:[2,8.2,3.37,-1.47],
 beacon:[4,0,0,5.],strand:[4,0,0,-5.],deck:[4,0,0,-5.5],torch:[4,0,0,-6.],panel:[-8,30.4,38.2,0],
 signal:[-8,11.18,2.64,0],festoon:[2,13.7,12.1,-1.47],
 bridge:[2,17.9,13.64,-2.55,4.37],bridgeWash:[2,18.77,13.62,0,4.037],
 highway:[3,22.4,35.1,3.23,8.37],path:[3,17.77,14.45,2.426,3.606],
 canopy:[3,13.29,17.34,0,3.428],
 flood:[2,13.6,9.19,0,3.436],wash:[2,11.2,6.4,0],store:[1,8.7,3.63,0],sign:[0,6.7,1.89,0]
}

window.CityNight=function(k){
  // Standalone material previews can run without WebGL2. The light field
  // and the full city renderer both rely on texelFetch and integer indices.
 if(k.renderer?.capabilities?.isWebGL2===false)return
 const T=k.T
 const data=new Float32Array(cells*(cells+rows)*4)
 const rank=new Float32Array(cells*cells*4)
 const tex=new T.DataTexture(data,cells,cells+rows,T.RGBAFormat,T.FloatType)
 tex.name='Street light field'
 tex.needsUpdate=true
 const cycle=new T.Vector4(),retail=new T.Vector4()
 const shared={nxCycle:{value:cycle},nxRetail:{value:retail}}
 const origin=new T.Vector2()
 const uniforms={...shared,nxSources:{value:tex},nxOrigin:{value:origin}}
 const cache=new WeakMap(),active=new Set(),color=new T.Color(),pos=new T.Vector3()
 const signals=[0,0],diodes=[0xff3522,0xffb833,0x2effb3].map(hex=>new T.Color(hex))
 const stats={fields:0,lights:0,halos:0,occupied:0,overflow:0}
 let dirty=true,atX=Infinity,atZ=Infinity,last=-Infinity,glow=null,hasLens=false

 function clock(s){
   if(s.uniforms.nxCycle===shared.nxCycle&&s.fragmentShader.includes('#define CITY_LIGHT_CLOCK'))return
   Object.assign(s.uniforms,shared)
   s.fragmentShader=clockGLSL+s.fragmentShader
 }
 function emission(s){
   if(s.uniforms.nxCycle===shared.nxCycle&&s.fragmentShader.includes('#define CITY_INTERIOR'))return
   Object.assign(s.uniforms,shared)
   s.fragmentShader=scheduleGLSL+s.fragmentShader
 }
 function bind(s,stage='fragment'){
   const field=stage==='vertex'?'vertexShader':'fragmentShader'
   Object.assign(s.uniforms,uniforms)
   if(!s[field].includes('#define CITY_NIGHT'))s[field]=glsl+s[field]
 }
 function lens(s){
   bind(s)
   const marker='vec3 raw=c;'
   hasLens=s.fragmentShader.includes(marker)
   if(!hasLens)return
   s.fragmentShader=s.fragmentShader.replace(marker,`
     // Directly lit people retain a negative motion flag in the HDR
     // target. Skip the second field lookup for fully covered pixels.
     if(nxRetail.y>.0&&z<228.&&wet<2.&&abs(wet+5.5)>.001){
       vec3 nxP=(cameraModel*vec4(p,1.)).xyz;
       vec3 nxFace=mat3(cameraModel)*n;
       vec3 nxLight=nxIncident(nxP,nxFace)*(1.-smoothstep(192.,228.,z));
       // Estimate the surface response from the linear diffuse image.
       // Dense arrays over the sidewalk can easily overexpose an entrance.
       // Roll off the incident power on uprights, preserving pigment colour.
       float nxY=dot(c,vec3(.2126,.7152,.0722));
       vec3 nxAlbedo=min(vec3(.74),sqrt(max(c,vec3(0.)))*vec3(2.93,2.51,2.18));
       float nxWall=1.-smoothstep(.265,.819,abs(nxFace.y));
       float nxPeak=max(nxLight.r,max(nxLight.g,nxLight.b));
       float nxGain=1./(1.+max(0.,nxPeak-.194)*(.147+.536*nxWall));
       nxAlbedo*=mix(vec3(1.),min(vec3(1.),.29+1.08*nxAlbedo),
                     .68*nxWall*smoothstep(.12,.54,nxPeak));
       // Only backlit prints carry this exact half-float. Leave headroom
       // on either side for normal opaque surfaces and wet paving tags.
       // MSAA can resolve a wet/dry boundary into the same narrow range.
       // Require a tagged neighbour on both axes. At this brightness the
       // next half-float is .00097656 away, outside the narrow tolerance.
       float nxReflect=1.;
       if(wet<.113&&wet> -5.499&&abs(wet+5.)>.003){
         // At an MSAA silhouette blend the unlit background's share
         // back in. Requiring a neighbouring body sample excludes leaf
         // coverage, glass and the separate vehicle motion flags.
         vec4 nxAround=vec4(textureLod(source,st+w,0.).a,textureLod(source,st-w,0.).a,
                            textureLod(source,st+h,0.).a,textureLod(source,st-h,0.).a);
         if(any(lessThan(abs(nxAround+5.5),vec4(.001)))){
           float background=clamp((wet+5.5)/6.5,.0,1.);
           nxReflect=background*background;
         }
       }else if(abs(wet-1.03125)<.0107){
         float nxAcross=max(textureLod(source,st+w,0.).a,textureLod(source,st-w,0.).a);
         float nxAbove=max(textureLod(source,st+h,0.).a,textureLod(source,st-h,0.).a);
         if(max(abs(nxAcross-1.03125),abs(nxAbove-1.03125))<.0008)
           nxReflect=smoothstep(.0012,.0107,abs(wet-1.03125));
       }
       c+=nxLight*nxAlbedo*(1.-smoothstep(.071,.65,nxY))*(nxGain*nxRetail.w*nxReflect);
     }
     vec3 raw=c;`)
 }
 function ground(s,kind){
   if(hasLens)return
   bind(s)
    // Limit the extra samples on solid architectural details to the block.
    const close=kind==='trim'
   s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
      if(nxRetail.y>.0${close?'&&dot(vViewPosition,vViewPosition)<9216.':''}){
        vec3 nxP=cameraPosition-vViewPosition*mat3(viewMatrix);
        vec3 nxFill=nxIncident(nxP,normal*mat3(viewMatrix));
        ${close?`
        nxFill*=(1.-smoothstep(51.,96.,length(vViewPosition)))*nxRetail.w/
            (1.+.512*max(nxFill.r,max(nxFill.g,nxFill.b)));
        `:''}
        outgoingLight+=diffuseColor.rgb*nxFill;
     }
     #include <opaque_fragment>`)
 }
 // Body pigments and smooth joint normals are available in the pedestrian
 // pass. Use them for local lighting instead of estimating the cloth's
 // reflectance from the scene colour. No new textures or pose attributes.
 function pedestrian(material,shadow){
   const amount=material.userData.environmentLight={value:1}
   const dress=material.onBeforeCompile,contact=shadow.onBeforeCompile
   material.onBeforeCompile=(s,r)=>{
     dress(s,r)
     bind(s)
     s.uniforms.nxPeople=amount
     const vars='uniform float nxPeople;\nvarying vec2 nxClear;\n'
     s.vertexShader=vars+s.vertexShader.replace('#include <project_vertex>',`
       #include <project_vertex>
       // Track the support plane as the foot rolls across a step or ramp.
       vec3 away=transformed-cameraPosition;
       float closeUp=1.-smoothstep(35.,256.,dot(away,away));
       nxClear=vec2(1.);
       if(nxPeople>.0&&vInterior>=.0&&closeUp>.001){
         vec4 person=rowAt(63);
         vec3 grade=rowAt(69).xyz;
         vec3 localPoint=transformed-vec3(person.x,grade.x,person.z);
         nxClear.x=localPoint.y-dot(localPoint.xz,grade.yz);
         if(nxClear.x<1.02){
           // The opposite shin interrupts the sky in the gap between
           // moving trouser legs. All three coordinates use the same pose.
           bool left=position.x<.0;
           vec3 ankle=rowAt(left?66:65).xyz;
           vec3 knee=rowAt(left?68:67).xyz;
           float shin=fabricContact(localPoint,ankle,knee,.072,.295);
           float low=1.-smoothstep(.36,.974,nxClear.x);
           nxClear.y=1.-low*shin*.277;
         }
         nxClear=mix(vec2(1.),nxClear,closeUp);
       }
     `)
     s.fragmentShader=vars+s.fragmentShader.replace('#include <opaque_fragment>',`
       #include <opaque_fragment>
       #ifdef CITY_BODY_HDR
         // Keep the motion mask active. A distinct half float between
         // -5 for moving geometry and -5.75 for a rigid chase target
         // also leaves a quarter-covered sample reactive in the rain.
         if(nxPeople>.0&&vInterior>=.0&&nxRetail.y>.0)gl_FragColor.a=-5.5;
       #endif
     `)
     if(hasLens)s.fragmentShader='#define CITY_BODY_HDR\n'+s.fragmentShader
   }
   shadow.onBeforeCompile=(s,r)=>{
     contact(s,r)
     bind(s,'vertex')
     clock(s)
     s.uniforms.nxPeople=amount
     s.vertexShader='#define CITY_CONTACT\nuniform float nxPeople;\n'+s.vertexShader
     s.fragmentShader=(hasLens?'#define CITY_BODY_HDR\n':'')+'uniform float nxPeople;\n'+s.fragmentShader
   }
   // Leave the destination's wetness code alone when the moving shadow
   // overlaps a puddle. RGB retains ordinary source-over blending.
   shadow.blending=T.CustomBlending
   shadow.blendSrc=T.SrcAlphaFactor;shadow.blendDst=T.OneMinusSrcAlphaFactor
   shadow.blendSrcAlpha=T.ZeroFactor;shadow.blendDstAlpha=T.OneFactor
 }
 // CityFinish leaves the shared vertex-colour material alone in Eco.
 // Keep its single program and avoid decorating every district material.
 if(k.eco&&k.pigments){
   const trim=k.pigments,original=trim.onBeforeCompile
   trim.onBeforeCompile=function(s,r){original.call(this,s,r);ground(s,'trim')}
 }
 // A backlit poster is already illuminated. Mark only its opaque surface,
 // keeping the existing artwork, colour pipeline, geometry and draw order.
 const prints=new WeakSet()
 function poster(mat,cover){
   if(!hasLens||!mat||mat.transparent||prints.has(mat))return
   prints.add(mat)
   // Glass and translucent printed halos use normal RGB blending, but
   // keep the source tag on the backing instead of diluting it with opacity.
   if(cover?.transparent&&cover.blending===T.NormalBlending&&!cover.premultipliedAlpha){
     cover.blending=T.CustomBlending
     cover.blendSrc=T.SrcAlphaFactor
     cover.blendDst=T.OneMinusSrcAlphaFactor
     cover.blendSrcAlpha=T.ZeroFactor
     cover.blendDstAlpha=T.OneFactor
   }
   const compile=mat.onBeforeCompile,key=mat.customProgramCacheKey()
   mat.customProgramCacheKey=()=>key+'/poster'
   mat.onBeforeCompile=function(s,r){
     compile.call(this,s,r)
     s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',
       '#include <opaque_fragment>\ngl_FragColor.a=1.03125;')
   }
   mat.needsUpdate=true
 }

 // New hints follow the kit's current metric frame. Fixtures collected
 // before an incremental landmark finishes become active only when the
 // group joins the scene. An eviction releases its entire list at once.
 function fixture(parent,x,y,z,hex=0xffc680,power=1,kind='sign',facing=0){
   if(!parent||!Number.isFinite(x+y+z+power)||power<=.0)return
   let page=cache.get(parent)
   if(!page){
     page={parent,sites:[],shown:false}
     cache.set(parent,page)
     parent.addEventListener('removed',()=>{active.delete(page);dirty=true})
     parent.addEventListener('added',()=>{active.add(page);dirty=true})
     if(parent.parent||parent===k.scene)active.add(page)
   }
   color.set(hex).multiplyScalar(power)
   const source={x,y,z,r:color.r,g:color.g,b:color.b,shape:kinds[kind]||kinds.sign,facing}
   page.sites.push(source)
   dirty=true
   return source
 }
 // A sheared column loses power even when the driver stops alongside it.
 // The next field build drops both its point contribution and its halo.
 function extinguish(source){
   if(!source||source.off)return
   source.off=true
   dirty=true;last=-Infinity
 }
 function light(x,y,z,hex=0xffc680,power=1,kind='sign'){
   // An overhead string represents several lanterns per metre. A point
   // at street level belongs to a single door or subway stair instead.
   if(kind==='lantern'&&y>3.55)kind='festoon'
   // shop() encodes the bay span as .228 per metre in its point power.
   if(kind==='store')k.daylight?.displays?.register(x,y-.49,z,1/.228,2.35,hex,.048*Math.min(1.48,power))
   pos.set(x,y,z)
   if(k.frame)pos.applyMatrix4(k.frame())
   fixture(k.parent,pos.x,pos.y,pos.z,hex,power,kind)
 }
 // A continuous field of downlights under an awning. Each sample
 // represents part of the luminous ceiling. The visible bulbs remain
 // in the original mesh, so these use the downward lobe without glare.
 function canopy(x,y,z,width,depth,hex=0xffddac,power=1){
   if(!(width>.36&&depth>.36))return
   const nx=Math.min(16,Math.ceil(width/3.828)),nz=Math.min(4,Math.ceil(depth/4.173))
   const dx=width/nx,dz=depth/nz,energy=power*Math.min(1.295,.109*dx*dz)
   for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
      light(x+dx*(i+.5-nx*.5),y,z+dz*(j+.5-nz*.5),hex,energy,'canopy')
   }
 }
 // Split a run of illuminated shop windows into short bays so a narrow
 // doorway and a whole block of glass deliver comparable street brightness.
 function shop(x,y,z,width,hex=0xffdaa5,power=1){
   if(!(width>.48))return
   const n=Math.min(12,Math.ceil(width/5.61)),dx=width/n
   const energy=power*Math.min(1.16,.228*dx)
   for(let i=0;i<n;i++)light(x+dx*(i+.5-n*.5),y,z,hex,energy,'store')
 }
 function signal(parent,frame,x,y,z,axis){
   pos.set(x,y,z).applyMatrix4(frame)
   const e=frame.elements
   const site=fixture(parent,pos.x,pos.y,pos.z,0xffffff,1,'signal',Math.atan2(e[8],e[10]))
   if(site)site.axis=axis
 }
 function panel(x,y,z,w,h,hex){
   if(!(w>.36&&h>.47&&w*h>2.))return
   k.daylight?.displays?.register(x,y,z,w,h,hex,.24,true)
   const frame=k.frame(),e=frame.elements,angle=Math.atan2(e[8],e[10])
   const lo=y-h*.5
   pos.set(x,lo,z).applyMatrix4(frame)
   if(pos.y-(k.height?.(pos.x,pos.z)||0)>19)return
   const count=Math.min(10,Math.ceil(w/7.5)),spread=w/count
   const energy=Math.min(1.43,.038*spread*Math.min(8.,h))
   for(let i=0;i<count;i++){
     pos.set(x+spread*(i+.5-count*.5),lo+Math.min(h*.39,3.44),z+.318).applyMatrix4(frame)
     fixture(k.parent,pos.x,pos.y,pos.z,hex,energy,'panel',angle)
   }
 }
 function visible(page){
   let parent=page.parent
   while(parent!==k.scene){
     if(!parent?.visible)return false
     parent=parent.parent
   }
   return true
 }
 function refreshPages(){
   for(const page of active){
     const shown=visible(page)
     if(shown!==page.shown){page.shown=shown;dirty=true}
   }
 }
 function rebuild(x,z){
   dirty=false
   atX=Math.round(x/12)*12;atZ=Math.round(z/12)*12
   origin.set(atX-step*cells/2,atZ-step*cells/2)
   rank.fill(0);data.fill(0,0,rank.length)
   let n=0,lit=0,overflow=0,occupied=0
   if(!glow)glow=halos(k)
   for(const page of active){
     if(!page.shown)continue
     // Some district roots carry a terrain translation outside the kit's
     // local frame. Apply it exactly once, when preparing this field.
     page.parent.updateWorldMatrix(true,false)
     const transform=page.parent.matrixWorld
     for(const source of page.sites){
       if(source.off)continue
       const {shape}=source
       const head=source.axis===undefined?-1:signals[source.axis]
       const {r,g,b}=head<0?source:diodes[head]
       pos.copy(source)
       if(head>=0)pos.y+=(1-head)*.327
       const {x,y,z}=pos.applyMatrix4(transform)
       const X=x-origin.x,Z=z-origin.y,R=shape[1]
       if(R&&(X< -R||Z< -R||X>step*cells+R||Z>step*cells+R))continue
        // Distant light sprites do not need a grid record. Skip whole
        // cable spans beyond their fading range with a wide FOV margin.
        if(!R&&shape[3]<=-5&&shape[3]>-6&&(x-atX)**2+(z-atZ)**2>4650*4650)continue
       if(n>=maximum||lit>=maximum){overflow++;continue}
       if(shape[3]!==0){
         glow.sources.setXYZW(lit,x,y,z,shape[3])
         glow.colors.setXYZ(lit++,r,g,b)
       }
       if(!R)continue
       const id=++n,base=rank.length+id*8
       data[base]=x;data[base+1]=y;data[base+2]=z;data[base+3]=R
       data[base+4]=r*shape[2];data[base+5]=g*shape[2];data[base+6]=b*shape[2];data[base+7]=shape[0]+source.facing
       const loX=Math.max(0,Math.floor((X-R)/step)),hiX=Math.min(cells-1,Math.floor((X+R)/step))
       const loZ=Math.max(0,Math.floor((Z-R)/step)),hiZ=Math.min(cells-1,Math.floor((Z+R)/step))
       const power=shape[2]*Math.max(r,g,b)
       const above=shape[4]??Math.max(1.4,y-(k.height?.(x,z)||0))
       const height=Math.min(R*R,above*above)+(shape[0]===3?7.4:2.41)
       for(let j=loZ;j<=hiZ;j++)for(let i=loX;i<=hiX;i++){
         const dx=(i+.5)*step-X,dz=(j+.5)*step-Z,d2=dx*dx+dz*dz
         const value=power*Math.max(.018,1-d2/(R*R))/(d2+height)
         const p=(j*cells+i)*4
         if(value<=rank[p+3])continue
         if(data[p]===0)occupied++
         let t=p+3
         while(t>p&&value>rank[t-1]){data[t]=data[t-1];rank[t]=rank[t-1];t--}
         data[t]=id;rank[t]=value
       }
     }
   }
   // Reordered lists of the same four lights give identical radiance.
   // Canonical order allows those cells to share the first shader tap.
   if(n>1)for(let i=0;i<rank.length;i+=4){
     if(!data[i+1])continue
     for(let j=i+1;j<i+4&&data[j];j++){
       const id=data[j]
       let at=j
       while(at>i&&data[at-1]>id){data[at]=data[at-1];at--}
       data[at]=id
     }
   }
   glow.g.instanceCount=lit
   if(lit)glow.sources.needsUpdate=glow.colors.needsUpdate=true
   tex.needsUpdate=true
   Object.assign(stats,{fields:stats.fields+1,lights:n,halos:lit,occupied,overflow})
 }
 function update(time=0){
   const smooth=T.MathUtils.smoothstep,sky=k.daylight,air=k.atmosphere
   const h=((air?.hour??14.5)+24)%24,rain=air?.rain||0
   const night=sky?.night??0,dim=Math.max(night*.76,1-(sky?.day??1))
   const hour=h<12?h+24:h
   const homes=.476-.346*smooth(hour,21.49,26.4)+.172*smooth(hour,28.3,30.85)
   const offices=.431-.238*smooth(hour,18.8,24.9)+.212*smooth(hour,29.6,32.2)
   const shops=.968-.648*smooth(hour,21.61,25.42)+.476*smooth(hour,29.4,31.7)
   const lamps=smooth(night,.093,.83)
   cycle.set(night,dim,homes,offices)
   retail.set(shops,lamps,rain,.69+.31*dim)
   if(lamps<=0.||!k.eye){
     if(glow)glow.mesh.visible=false
     dirty=true
     return
   }
   const {x,z}=k.eye
   // The traffic controller already publishes the active red, amber
   // or green lens per axis. Refresh the field only at a phase change.
   const states=k.shared?.signalHeads?.signals?.value
   if(states&&(signals[0]!==states[0].x||signals[1]!==states[1].x)){
     signals[0]=states[0].x;signals[1]=states[1].x
     dirty=true;last=-Infinity
   }
   const moved=Math.max(Math.abs(atX-x),Math.abs(atZ-z))
   if(time-last>.13||time<last||moved>12||!glow){
     refreshPages()
     if(dirty||moved>12)rebuild(x,z)
     last=time
   }
   glow.mesh.visible=glow.g.instanceCount>0
   glow.glow.set(lamps,rain,time)
 }

 // The kit batches each built-in plane or box face as a pair of
 // triangles. Measure those faces before rebasing, so an occupancy
 // boundary cannot run through the middle of a hand-placed window.
 // Leave horizontal glass, narrow reveals and custom geometry alone.
 function panes(g,tiles){
   const P=g.attributes.position.array,N=g.attributes.normal.array,I=g.index.array
   const out=new Uint16Array(P.length)
   for(let j=0;j+5<I.length;){
     const a=I[j],b=I[j+1],c=I[j+2],d=I[j+3],e=I[j+4],f=I[j+5]
     const first=Math.min(a,b,c,d,e,f),last=Math.max(a,b,c,d,e,f)
     if(last-first!==3||j+6<I.length&&I[j+6]<=last){j+=3;continue}
     j+=6
     const start=first*3,end=last*3
     const nx=N[start],nz=N[start+2]
     if(Math.abs(N[start+1])>.125||nx*N[end]+nz*N[end+2]<.978)continue
     let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity
     for(let v=start;v<=end;v+=3){
       const x=P[v]*nz-P[v+2]*nx,y=P[v+1]
       x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)
     }
     const w=x1-x0,h=y1-y0
     if(w<.22||h<.31)continue
     const plane=P[start]*nx+P[start+2]*nz
     const site=1+((Math.round(plane*1.3)+Math.round(37*nx+89*nz))&1023)
     const left=Math.round(x0*.511)&511,floor=Math.round(y0*.351)&511
     // A continuous loft sheet can span several bays behind the
     // masonry. Its lower-left UV carries the authored grid counts.
     const uv=g.attributes.uv?.array,slot=first*2
     const grid=uv&&uv[slot]<0&&uv[slot+1]<0
     let across=grid?-uv[slot]:Math.max(1,Math.round(w/3.27))
     let up=grid?-uv[slot+1]:Math.max(1,Math.round(h/3.72))
     // A casement card can cover a single room, a row of several
     // grouped sashes, or a full tower elevation at a known UV scale.
     if(tiles==='sash')across=up=1
     else if(uv&&Array.isArray(tiles)){
       const u=uv[slot],v=uv[slot+1]
       const du=Math.max(Math.abs(u-uv[slot+2]),Math.abs(u-uv[slot+4]),Math.abs(u-uv[slot+6]))
       const dv=Math.max(Math.abs(v-uv[slot+3]),Math.abs(v-uv[slot+5]),Math.abs(v-uv[slot+7]))
       across=Math.max(1,Math.round(du*tiles[0]))
       up=Math.max(1,Math.round(dv*tiles[1]))
     }
     for(let v=start;v<=end;v+=3){
       out[v]=Math.round((left+(P[v]*nz-P[v+2]*nx-x0)*(across/w))*64)
       out[v+1]=Math.round((floor+(P[v+1]-y0)*(up/h))*64)
       out[v+2]=site
     }
   }
   g.setAttribute('nxSuite',new T.BufferAttribute(out,3))
 }
 // Surveyed panels already encode storey and bay coordinates in their
 // original UVs. Share the room shader without adding another attribute.
 function rooms(s){
   emission(s)
   if(s.fragmentShader.includes('vec3 nxRecess('))return
   s.fragmentShader=s.fragmentShader.replace('#endif // CITY_INTERIOR','#endif // CITY_INTERIOR\n'+recessGLSL)
 }
 function suites(s){
   if(s.vertexShader.includes('attribute vec3 nxSuite;'))return
   rooms(s)
   const code='varying vec3 nxPane;\n'
   s.vertexShader='attribute vec3 nxSuite;\n'+code+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      nxPane=nxSuite*vec3(.015625,.015625,1.);
   `)
   s.fragmentShader=code+s.fragmentShader
 }
 const tagged=new WeakSet()
 // Atlas cells in 64 px design units. A crossbar entry gives the widths
 // of a vertical and horizontal sash and its offset below centre. The kit writes
 // unwrapped bay and floor counts to UV before material.map.repeat.
 // A point on the plane dotted with its normal is constant across the
 // entire elevation. Include its painted finish for adjoining row houses.
 function atlas(mat,w,h,top,office,bars){
   if(!mat?.isMaterial||tagged.has(mat))return mat
   tagged.add(mat)
   const original=mat.onBeforeCompile,base=mat.customProgramCacheKey()
   const shape=new T.Vector4(w/64,h/64,(top+h*.5)/64-.5,office)
   const bar=bars&&new T.Vector3(...bars).multiplyScalar(1/64)
   mat.customProgramCacheKey=()=>base+'/district panes'+(bar?'/sash':'')
   mat.onBeforeCompile=function(s,r){
     original.call(this,s,r);emission(s)
     s.uniforms.nxTile={value:shape}
     if(bar)s.uniforms.nxBar={value:bar}
     const vars='varying vec3 nxBays;\n'
     s.vertexShader=vars+s.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       float nxAddress=dot(position.xz,normal.xz)*1.83;
       #ifdef USE_COLOR
         nxAddress+=dot(color.rgb,vec3(59.,171.,27.));
       #endif
       nxBays=vec3(uv,floor(nxAddress+.5));
     `)
     s.fragmentShader='uniform vec4 nxTile;\n'+(bar?'uniform vec3 nxBar;\n':'')+vars+s.fragmentShader.replace('#include <opaque_fragment>',`
       if(nxCycle.x>0.){
         vec2 cell=nxBays.xy+vec2(.0,nxTile.z);
         vec2 pixel=fwidth(cell);
         vec2 opening=nxOpening(cell,nxTile.xy,pixel);
         ${bar?'opening=max(vec2(0.),opening-nxOpening(cell+vec2(.0,nxBar.z),nxBar.xy,pixel));':''}
         vec3 lit=nxTenancy(cell,nxBays.z,nxTile.w,pixel);
         float shade=smoothstep(.097,.473,diffuseColor.r);
         outgoingLight+=lit*opening.x*opening.y*(.833-.301*shade);
       }
       #include <opaque_fragment>
     `)
   }
   mat.needsUpdate=true
   return mat
 }
 // Architectural washing is evaluated on the actual stone or steel,
 // with a shared time switch across street and skyline levels of detail.
 function wash(mat,key,body,setup){
   if(!mat?.isMaterial||tagged.has(mat))return mat
   tagged.add(mat)
   const original=mat.onBeforeCompile,base=mat.customProgramCacheKey()
   const site=k.frame?k.frame().clone().invert():new T.Matrix4()
   mat.customProgramCacheKey=()=>base+'/wash/'+key
   mat.onBeforeCompile=function(s,r){
     original.call(this,s,r);clock(s)
     setup?.(s)
     s.uniforms.nxLocal={value:site}
     const vars='varying vec3 nxStone,nxNormal;\n'
     s.vertexShader='uniform mat4 nxLocal;\n'+vars+s.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       nxStone=(nxLocal*vec4(position,1.)).xyz;
       nxNormal=mat3(nxLocal)*normal;
     `)
     s.fragmentShader=vars+s.fragmentShader.replace('#include <opaque_fragment>',`
        if(nxCycle.x>.0){
          vec3 nxLamp=vec3(0.);
          ${body}
          outgoingLight+=nxLamp*nxCycle.x;
        }
        #include <opaque_fragment>
     `)
   }
   mat.needsUpdate=true
   return mat
 }
 function tint(mat,kind='sign',gain=1){
   if(!mat||tagged.has(mat))return mat
   tagged.add(mat)
   const original=mat.onBeforeCompile,key=mat.customProgramCacheKey()
   const basic=!!mat.isMeshBasicMaterial
   if(kind==='home'||kind==='office')mat.userData.nightPanes=true
   mat.customProgramCacheKey=()=>key+'/night/'+kind
   mat.onBeforeCompile=function(s,r){
     original.call(this,s,r)
     s.uniforms.nxGain={value:gain}
     let effect
     if(kind==='home'||kind==='office'){
       suites(s)
       const code='varying vec3 nxSite,nxFacing;\n'
       s.vertexShader=code+s.vertexShader.replace('#include <begin_vertex>',`
         #include <begin_vertex>
         nxSite=(modelMatrix*vec4(position,1.)).xyz;
         nxFacing=mat3(modelMatrix)*normal;
       `)
       s.fragmentShader=code+s.fragmentShader
       effect=`
         vec3 nxLit=nxRecess(nxPane,normalize(nxFacing),normalize(cameraPosition-nxSite),
                  ${kind==='home'?'0.':'1.'},.0,fwidth(nxPane.xy));
         outgoingLight+=nxLit*nxGain;`
     }else{
       clock(s)
       const bulb=kind==='lantern',store=kind==='store'
       effect=`
         float nxHigh=max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b));
         float nxEnergy=${bulb?'1.31+1.32*smoothstep(.038,.811,nxHigh)':store?'.72+.429*smoothstep(.21,.842,nxHigh)':'.354+1.167*smoothstep(.114,.729,nxHigh)'};
         vec3 nxEmission=diffuseColor.rgb*nxEnergy*nxGain;
         outgoingLight=mix(outgoingLight,nxEmission+outgoingLight*${basic?'.0':'.23'},nxCycle.x);`
     }
     s.fragmentShader='uniform float nxGain;\n'+s.fragmentShader.replace('#include <opaque_fragment>',effect+'\n#include <opaque_fragment>')
   }
   mat.needsUpdate=true
   return mat
 }
 return {uniforms,glsl,clock,emission,bind,lens,ground,pedestrian,light,fixture,extinguish,panel,canopy,shop,poster,signal,panes,suites,rooms,tint,wash,atlas,stats,update}
}
})()
