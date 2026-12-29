'use strict'
// Subpixel coverage for cast-iron railings, fire escapes and distant stone
// trim. The ordinary MSAA path remains authoritative for direct draw() calls
// and diagnostic comparisons. Only consecutive playback frames use history.
// Opaque moving fragments carry a negative coverage flag in the unused HDR
// alpha channel. The regular over operator still mixes translucent RGB in
// the usual way. -5 survives a 1/4 MSAA pixel and some glazing over the body.
// Only the offscreen HDR path installs this hook. Shadows keep their own code.
window.CityMotionCoverage=function(material,expression,rigid=false){
 if(!material||material.transparent||material.alphaToCoverage||material.blending!==THREE.NormalBlending)return
 const previous=material.onBeforeCompile,key=material.customProgramCacheKey()
 material.customProgramCacheKey=()=>key+'/motion/'+(expression||(rigid?'rigid':'all'))
 material.onBeforeCompile=function(shader,renderer){
   previous.call(this,shader,renderer)
   const output='#include <opaque_fragment>'
   if(!shader.fragmentShader.includes(output))return
   if(expression){
     const declare='varying float vMovingMask;\n'
     shader.vertexShader=declare+shader.vertexShader.replace('#include <project_vertex>',
       '#include <project_vertex>\nvMovingMask=('+expression+')?1.:0.;')
     shader.fragmentShader=declare+shader.fragmentShader.replace(output,output+'\nif(vMovingMask>.5)gl_FragColor.a=-5.;')
   }else shader.fragmentShader=shader.fragmentShader.replace(output,output+(rigid?'\ngl_FragColor.a=-14.;':'\ngl_FragColor.a=-5.;'))
 }
}
window.CitySteady=function(T,renderer,scene,cam,view,film,source){
 const makeTarget=()=>new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,depthBuffer:false,stencilBuffer:false,generateMipmaps:false})
 const clips=new T.Matrix4(),previous=new T.Matrix4()
 // One rigid reference frame is enough for the touring car. Its own past
 // transform cancels the chase motion without a velocity render target.
 const relative=new T.Matrix4(),priorModel=new T.Matrix4(),inverse=new T.Matrix4()
 let lastSubject=null
 const prevPos=new T.Vector3(),prevRotation=new T.Quaternion()
 const history=[makeTarget(),makeTarget()]
 const sample=new T.Vector2()
 const uniforms={
   ...film.uniforms,historyFrame:{value:history[0].texture},oldClip:{value:clips},subjectClip:{value:relative},follow:{value:0},weight:{value:0},phase:{value:0},reactive:{value:1},travel:{value:0}
 }
 const fragment=film.fragmentShader.split('gl_FragColor=vec4(c,1.);')[0].replace('vec3 c=texture2D(source,st).rgb;','vec4 origin=texture2D(source,st);vec3 c=origin.rgb;vec3 streetBase=c;').replace('float angle=6.28318*rng;', 'float angle=6.28318*fract(rng+phase);')
 const accum=new T.ShaderMaterial({uniforms,defines:{...film.defines},depthTest:false,depthWrite:false,toneMapped:false,
  vertexShader:film.vertexShader,fragmentShader:`
  uniform sampler2D historyFrame;
  uniform mat4 oldClip,subjectClip;
  uniform float follow;
  uniform float weight,phase,reactive,travel;
  float intensity(vec3 col){return dot(col,vec3(.24,.64,.12));}
  `+fragment+`
  bool attached=origin.a< -5.75&&follow>.5;
  vec4 prev=attached?subjectClip*vec4(p,1.):oldClip*vec4(p,1.);
  vec2 uvOld=prev.xy/max(.001,prev.w)*.5+.5;
  bool visible=prev.w>.02&&all(lessThan(abs(uvOld-.5),vec2(.5)-px*.566));
  bool moving=origin.a<-.025&&reactive>.5;
  if(visible&&weight>0.){
    // Project a static world sample onto the last camera. A depth test and
    // current-neighbourhood bounds reject moving traffic, changing signs,
    // progressive LOD swaps and surfaces revealed behind a moving walker.
    vec4 old=textureLod(historyFrame,uvOld,0.);
    float speed=length((uvOld-st)/px);
    float delta=abs((attached?-old.a:old.a)-prev.w);
    float same=1.-smoothstep(.016+.005*prev.w,.091+.024*prev.w,delta);
    vec3 ab=textureLod(source,st+w,0.).rgb,ba=textureLod(source,st-w,0.).rgb;
    vec3 cd=textureLod(source,st+h,0.).rgb,dc=textureLod(source,st-h,0.).rgb;
    vec3 low=min(min(ab,ba),min(cd,dc));
    vec3 high=max(max(ab,ba),max(cd,dc));
    // The neighbours are linear scene radiance before AO. Apply the local
    // transfer to their bounds. Limit clipping along a hue-preserving ray.
    vec3 transfer=clamp((c+.008)/(streetBase+.008),.25,1.42);
    float L=intensity(c);
    float edge=smoothstep(.017,.28,intensity(high-low));
    float diff=abs(intensity(old.rgb)-L)/(.105+max(L,intensity(old.rgb)));
    float still=1.-smoothstep(.11,2.4,speed);
    vec3 pad=vec3(.009+.043*L+.077*edge*still);
    low=min(low*transfer,c)-pad;
    high=max(high*transfer,c)+pad;
    vec3 box=.5*(low+high);
    vec3 extent=.5*(high-low);
    vec3 relative=(old.rgb-box)/extent;
    vec3 unit=abs(relative);
    vec3 valid=box+(old.rgb-box)/max(1.,max(unit.x,max(unit.y,unit.z)));
    float stable=(.15+.85*same)*(.38+.62*still);
    float alpha=weight*stable*(1.-.39*smoothstep(.34,.86,diff));
    // Preserve subpixel coverage even when an iron bar's depth sample
    // alternates between the foreground and sky at a stationary pose.
    alpha=max(alpha,weight*still*edge*(.976-.068*smoothstep(.48,.98,diff)));
    alpha*=1.-smoothstep(16.,69.,speed);
    // In camera motion, bilinear history is softest on thin foreground
    // details. Work in a compressed luminance space to avoid drawing a
    // sunlit window's bright fringe across a dark sill.
    float room=smoothstep(3.,38.,z);
    float ceiling=weight*mix(.375,.72,room);
    float dynamic=min(alpha,ceiling);
    float scale=(.16+intensity(valid))/(.16+L);
    dynamic=dynamic/(dynamic+(1.-dynamic)*clamp(scale,.51,3.6));
    alpha=mix(alpha,dynamic,travel);
    // Cover both leading and trailing edges. The previous depth is marked
    // too, so revealing a thin static cable never borrows a taxi's paint.
    if(attached&&old.a<0.&&old.a> -180.){
      // Wheel, instrument and hand motion is not fully rigid. Reject
      // a change in depth or intensity before retaining chassis detail.
      float alike=1.-smoothstep(.13,.54,diff);
      float agree=(.28+.72*same)*alike;
      float keep=mix(.84,.34,smoothstep(.8,6.,speed))*agree;
      alpha=min(.91*weight,max(alpha*alike,weight*keep));
    }else if(moving||old.a<0.)alpha*=.175*(1.-smoothstep(.08,.39,diff));
    // Wet pixels already carry the mirror's band and signed slope. The
    // reflected image moves with the surface even at rest. Retain less
    // history within rowing distance and more for the thin far skyline.
    if(origin.a>2.)alpha=min(alpha,mix(.55,.78,smoothstep(14.,82.,z)));
    c=mix(c,valid,alpha);
  }
  gl_FragColor=vec4(c,attached?-z:moving?-8192.:z);
 }`})
 const hdr={value:null},pixel=new T.Vector2()
 const present=new T.ShaderMaterial({depthWrite:false,depthTest:false,uniforms:{imageHDR:hdr,pixel:{value:pixel}},
   vertexShader:film.vertexShader,
   fragmentShader:`
    varying vec2 st;
    uniform sampler2D imageHDR;
    uniform vec2 pixel;
    void main(){
     vec3 c=texture2D(imageHDR,st).rgb;
     // Recover a small amount of texture contrast lost to re-projection.
     vec2 a=vec2(pixel.x,0.),b=vec2(0.,pixel.y);
     vec3 avg=.25*(texture2D(imageHDR,st+a).rgb+texture2D(imageHDR,st-a).rgb+
                  texture2D(imageHDR,st+b).rgb+texture2D(imageHDR,st-b).rgb);
     vec3 bias=.105*(c-avg);
     vec3 radius=.095*c+.0018;
     gl_FragColor=vec4(max(c+clamp(bias,-radius,radius),vec3(0.)),1.);
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
     float n=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
     gl_FragColor.rgb+=(n-.5)*.009;
    }`})
 const plane=new T.PlaneGeometry(2,2)
 const resolveScene=new T.Scene(),presentScene=new T.Scene()
 resolveScene.add(new T.Mesh(plane,accum))
 presentScene.add(new T.Mesh(plane,present))
 // Opposite pairs, zero mean in every two frames. The short sequence
 // keeps the noise floor stable between camera changes.
 const pattern=[[-.31,.106],[.31,-.106],[.113,.343],[-.113,-.343],[.365,.244],[-.365,-.244],[.208,-.391],[-.208,.391]]
 let cursor=0,count=0,zoom=-1
 const control={value:1,subject:null,follow:true,reactive:uniforms.reactive,peak:.935,jitter:.62,frames:0,reset(){count=0},
   prepare(issue=renderer.compileAsync.bind(renderer)){
    // Resolve to linear HDR and present to the sRGB backbuffer. Three's
    // program key includes the target colour space. Priming both on the
    // screen would leave a blocking link on the first moving frame.
    const target=renderer.getRenderTarget()
    try{
      renderer.setRenderTarget(history[0])
      const resolved=issue(resolveScene,view)
      renderer.setRenderTarget(null)
      return Promise.all([resolved,issue(presentScene,view)])
    }finally{renderer.setRenderTarget(target)}
   },
   draw(){
    const w=source.width,h=source.height
    if(history[0].width!==w||history[0].height!==h){
      history[0].setSize(w,h);history[1].setSize(w,h)
      pixel.set(1/w,1/h);count=0
    }
    cam.updateMatrixWorld()
    const moved=cam.position.distanceTo(prevPos),turn=1-Math.abs(cam.quaternion.dot(prevRotation))
    const zooming=Math.abs(zoom-cam.fov)>.1
    const subject=control.follow&&control.subject?.parent&&control.subject.visible?control.subject:null
    uniforms.follow.value=subject&&subject===lastSubject?1:0
    if(subject){
      subject.updateWorldMatrix(true,false)
      relative.multiplyMatrices(previous,priorModel)
      inverse.copy(subject.matrixWorld).invert()
      relative.multiply(inverse).multiply(cam.matrixWorld)
      priorModel.copy(subject.matrixWorld)
    }
    lastSubject=subject
    clips.multiplyMatrices(previous,cam.matrixWorld)
    previous.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
    prevPos.copy(cam.position);prevRotation.copy(cam.quaternion);zoom=cam.fov
    const e=cam.projectionMatrix.elements,u=e[8],v=e[9],j=pattern[cursor%8]
    // Preserve subpixel detail while walking, flying or looking around.
    // The shader evaluates motion independently per pixel. Only big turns,
    // view changes and discontinuous jumps should discard an entire frame.
    if(zooming||moved>3.15||turn>.00126){count=0;return false}
    const motion=T.MathUtils.clamp(Math.max(moved*.73,Math.sqrt(Math.max(0,turn))*26),0,1)
    const travel=uniforms.travel.value=T.MathUtils.smoothstep(Math.max(moved*58,Math.sqrt(Math.max(0,turn))*1630),.031,1.)
    const amplitude=1.-travel*.856
    sample.set(2*j[0]/w,2*j[1]/h).multiplyScalar(control.jitter*amplitude)
    // Jitter only the actual colour and depth rasterization. Camera rays,
    // overlays, pedestrian simulation, light and reflection probes use the
    // stable matrix before and after this function.
    try{
      e[8]=u+sample.x;e[9]=v+sample.y
      cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert()
      renderer.setRenderTarget(source);renderer.render(scene,cam)
    }finally{
      e[8]=u;e[9]=v
      cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert()
    }
    uniforms.phase.value=((cursor*.618033989)%1)*(1.-motion*.81)
    uniforms.weight.value=Math.min(control.peak,count/(count+1))*(1.-.38*motion)
    const write=history[cursor&1]
    uniforms.historyFrame.value=history[(cursor+1)&1].texture
    renderer.setRenderTarget(write);renderer.render(resolveScene,view)
    hdr.value=write.texture
    renderer.setRenderTarget(null);renderer.render(presentScene,view)
    count=Math.min(32,count+1);cursor++;control.frames=cursor;return true
   }}
 return control
}

