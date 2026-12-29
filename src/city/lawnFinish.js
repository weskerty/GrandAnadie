// Surveyed parks and raised, built lawns share the same PBR images.
// Wear follows the closest playing-field edge. Mower stripes span the
// site and remain independent of the much finer scans of blades and thatch.
;(()=>{
'use strict'
// Ground-locked layers of clipped grass for parks and raised lawns. At a
// grazing angle a pixel can span dozens of blades along the line of sight
// while still resolving the width of a tuft. Use the area of that pixel
// for the mip level, limiting the anisotropy at the horizon. All three
// bands and the close blades use the existing 256² noise atlas.
window.CityLawnNap=`
 // A clump in the thatch. Draw the shadow and curled tip together
 // so the brightest sliver darkens toward the base. Footprint is in
 // cell widths. The filtered sides blend even as a blade goes subpixel.
 vec3 ctLeaf(sampler2D atlas, vec2 st, float footprint, float lay) {
   vec4 rng=textureLod(atlas,(floor(st)+.5)/256.,0.);
   vec2 p=fract(st)-.5;
   vec2 dir=vec2(rng.x-.499+.274*lay,rng.y-.5);
   dir*=inversesqrt(dot(dir,dir)+.000017);
   vec2 q=vec2(dot(p,dir),dot(p,vec2(-dir.y,dir.x)));
   float lengthU=.244+.186*rng.w;
   float t=clamp(.5+.5*q.x/lengthU,0.,1.);
   q.y+=(rng.z-.5)*(.15-.37*t*(1.-t));
   float width=(.049+.066*rng.z)*(1.19-.64*t);
   float m=max(.019,footprint*.884);
   // Keep the blurred part of a blade away from the repeat seam.
   float outer=min(.5-abs(p.x),.5-abs(p.y));
   float reach=(1.-smoothstep(lengthU-m,lengthU+m,abs(q.x)))*smoothstep(0.,min(.134,.56*m),outer);
   float edge=abs(q.y)-width;
   float cover=(1.-smoothstep(-m,m,edge))*reach*min(1.,1.82*width/m);
   float ao=(1.-smoothstep(-m,m,abs(q.y+.069)-width*1.53))*reach;
   float fold=clamp(q.y/(width+.85*m),-1.,1.);
   float value=cover*(.037+.784*t+.438*fold+.419*(rng.w-.5))-.29*ao;
   return vec3(value,cover*(.44*t+.61*(rng.z-.5)),cover*(fold-.41+.63*t));
 }
 void ctNap(sampler2D atlas, vec2 p, vec2 eye, vec2 size, vec2 slope,
            float nap, float strength, inout vec3 grass, inout vec2 bump) {
   float across=max(.001,min(size.x,size.y));
   float along=max(size.x,size.y);
   float footprint=max(along*.114,sqrt(along*across)*.61);
   if(footprint>.68)return;
   vec2 ray=eye*inversesqrt(4.+dot(eye,eye));
   float skim=clamp(1.-across/(along+.0001),0.,1.);
   float gloss=skim*dot(ray,slope)*nap;
   vec2 m=vec2(dot(p,slope),dot(p,vec2(-slope.y,slope.x)));
   float lod=log2(max(.001,footprint));
   vec4 coarse=textureLod(atlas,m*vec2(1.967,2.625)/256.,max(0.,lod+1.24))-.5;
   vec4 row=textureLod(atlas,(m*vec2(8.1,13.2)+coarse.xy*.84)/256.,max(0.,lod+3.33))-.5;
   float blade=dot(row.yzw,vec3(.31,.47,.26));
   float grain=dot(coarse.zw,vec2(.098,.139));
   float tip=0.;
   if(footprint<.097) {
     vec4 fine=textureLod(atlas,(m*vec2(22.4,38.1)+row.zx*1.44)/256.,max(0.,lod+4.87))-.5;
     float weight=1.-smoothstep(.027,.097,footprint);
     tip=dot(fine.xyz,vec3(.44,.79,.47))*weight;
     bump+=fine.yw*weight*.38*strength;
   }
   float amount=strength*(1.-smoothstep(.28,.68,footprint));
   // Mown stems bend with the pass. Their pale tips face the observer
   // in alternating rows. Between them the thatch is darker and cooler.
   float glint=max(0.,blade+tip-.154)*(.18+.14*skim+.12*gloss);
   float relief=grain+blade*.44+tip*.67+gloss*.062;
   grass*=max(vec3(.36),1.+amount*(relief+glint*vec3(1.41,1.,.47)));
   bump+=amount*(row.xz*.26+coarse.zx*.081);
   // In open lawns the clipped surface catches more yellow light.
   // Vary this with stand density, dry ground and the mower's direction.
   float lawn=smoothstep(.514,1.024,strength);
   float sun=lawn*(1.-smoothstep(.29,.66,footprint));
   float fleck=clamp(.75*coarse.x+.47*coarse.z+.62*row.w,-.69,.69);
   grass*=1.+sun*(vec3(.102,.098,-.29)+vec3(.202,.107,.049)*fleck);
   if(footprint<.014){
     vec2 sight=vec2(dot(ray,slope),dot(ray,vec2(-slope.y,slope.x)));
     // Different heights in the sward expose the base as the eye moves.
     // Keep the roots fixed in the same metre grid on every pass.
     vec2 bed=m+row.zw*.018;
     vec2 u=(bed+.013*sight)*28.46+17.523;
     vec2 v=mat2(.754,.657,-.657,.754)*(bed+.034*sight)*42.98+27.402;
     vec3 a=ctLeaf(atlas,u,footprint*28.46,.812*nap+row.y);
     vec3 b=ctLeaf(atlas,v,footprint*42.98,-.52*nap+row.x);
     vec3 stems=1.02*a+1.01*b;
     float gain=(.407+.512*lawn)*(1.-smoothstep(.0035,.014,footprint));
     grass*=max(vec3(.38),1.+gain*(stems.x+stems.y*vec3(.578,.346,-.139)));
     bump+=vec2(stems.z,b.z-a.z)*(.422*gain);
   }
 }
`
// Map a point in a local sheet to the living blade pool. The supplied
// height can be a level or a function of the original site coordinates.
// Nothing from the pool is ever sampled by the walking or collision code.
window.CityLawnRoots=(k,tag,x,z,w,d,height,avoid=null)=>{
 const frame=k.frame(),e=frame.elements
 const centre=new k.T.Vector3(x,0,z).applyMatrix4(frame)
 const axis=new k.T.Vector2(e[0],e[2]).normalize()
 const courts=k.shared.cutLawns??=new Map()
 if(!courts.has(tag)){
   const variable=typeof height==='function',offset=centre.y
   const y=offset+(variable?height(x,z):height)
   const surface=variable?(u,v)=>offset+height(u,v):null
   courts.set(tag,{x:centre.x,z:centre.z,y,c:axis.x,s:axis.y,u:x,v:z,w:w*.5,d:d*.5,avoid,surface})
 }
 return {axis,bounds:new k.T.Vector4(centre.x,centre.z,w*.5,d*.5)}
}
// Short, maintained turf. Share the atlas, metric UVs and filtered
// lighting between a whole sheet and a lawn cut out of a paved plaza.
// Derivatives are supplied by the caller before any path-edge branch.
window.CityLawnSurface=(k,s)=>{
 const grass=k.shared?.grassScan
 if(!grass)return false
 Object.assign(s.uniforms,{ctImage:{value:grass.color},ctNor:{value:grass.normal},ctNoise:{value:grass.noise}})
 s.fragmentShader=`
   uniform sampler2D ctImage,ctNor,ctNoise;
   ${window.CityLawnNap}
   vec3 ctMown(vec2 uv,vec2 eye,vec2 dx,vec2 dy,float edge,float summer,out vec2 n){
     vec2 span=vec2(length(dx),length(dy));
     float px=max(max(span.x,span.y)*.109,sqrt(span.x*span.y)*.691);
     vec2 direction=eye*inversesqrt(3.+dot(eye,eye));
     vec4 drift=textureGrad(ctNoise,(uv*.144+27.18)/256.,dx*(.144/256.),dy*(.144/256.));
     vec4 ctPatch=textureGrad(ctNoise,(uv*.681+drift.xy*.41+35.)/256.,dx*(.681/256.),dy*(.681/256.));
     vec2 q=uv*.341+drift.rg*.354;
     mat2 diagonal=mat2(.716,-.698,.698,.716)*.517;
     vec2 r=diagonal*uv+ctPatch.zw*.189;
     vec3 a=textureGrad(ctImage,q,dx*.341,dy*.341).rgb;
     vec3 b=textureGrad(ctImage,r,diagonal*dx,diagonal*dy).rgb;
     float f=.156+.537*drift.w+.122*ctPatch.g;
     vec3 cut=mix(a,b,f);
     n=textureGrad(ctNor,q,dx*.341,dy*.341).rg-.5;
     n+=.637*(textureGrad(ctNor,r,diagonal*dx,diagonal*dy).rg-.5);
     // The clipped leaf bends away from the last pass of the mower.
     // Alternate the warm/cool tilt rather than tinting entire panels.
     float path=uv.x*1.164+.068*sin(uv.y*.36)+.084*(ctPatch.w-.5);
     float lane=clamp(sin(path)*1.85,-1.,1.)*(1.-smoothstep(.36,1.92,px));
     float track=abs(fract(path*.31830989+.5)-.5);
     float tire=(1.-smoothstep(.003,.026+px*.29,abs(track-.058)))*(1.-smoothstep(.056,.324,px));
     float stripe=1.+(.072+.049*direction.y)*lane-.071*tire;
     n.y+=lane*.062;
     float edgeWear=(1.-smoothstep(.06,.664+.556*drift.b,edge+.223*ctPatch.z))*.361;
     float sun=smoothstep(.39,.871,.46*drift.x+.41*drift.y+.205*ctPatch.z);
     float straw=smoothstep(.643,.926,.52*ctPatch.x+.306*drift.b+.182*a.g+.143*sun);
     float worn=clamp(edgeWear+.42*straw+.074*sun,.0,.751);
     float dry=clamp(.206+.303*summer+.306*drift.r+.263*(ctPatch.z-.5),.0,1.);
     vec3 green=mix(vec3(.263,.864,.539),vec3(.591,1.124,.793),dry);
     vec3 grass=mix(cut*green,cut*vec3(.982,.814,.643)+vec3(.039,.029,.015),worn);
     float value=.661+.282*ctPatch.a+.234*drift.b+.129*ctPatch.g;
     grass*=value*stripe;
     // Individual tufts catch points of light in the middle distance.
     // Filter only the line-of-sight axis that crosses a large footprint.
     if(px<.187){
       vec2 m=uv*vec2(13.78,21.31);
       vec2 d=vec2(13.78,21.31)/256.;
       vec4 clump=textureGrad(ctNoise,(m+ctPatch.zx)/256.,dx*d,dy*d)-.5;
       float shape=dot(clump.xyz,vec3(.49,.46,.58));
       float catchLight=max(0.,shape-.147)*.4;
       float gain=1.-smoothstep(.057,.187,px);
       n+=clump.xw*gain*.246;
       grass*=1.+gain*(shape*.482+catchLight*vec3(1.26,1.,.43));
     }
     ctNap(ctNoise,uv,eye,span,vec2(0.,1.),lane,1.137,grass,n);
     return grass;
   }
 `+s.fragmentShader
 return true
}
window.CityLawnFinish=(k,tag,x,z,w,d,y=.063,avoid=null,bands=null,taper=0)=>{
 if(!k.shared?.grassScan)return null
 const T=k.T,fields=k.shared.lawnMaterials??=new Map()
 if(fields.has(tag))return fields.get(tag)
 const {axis,bounds}=window.CityLawnRoots(k,tag,x,z,w,d,y,avoid)
 const mat=new T.MeshStandardMaterial({roughness:.94})
 mat.name=tag+' · cut turf'
 mat.customProgramCacheKey=()=>'cut-turf6'
 mat.onBeforeCompile=s=>{
    Object.assign(s.uniforms,{ctFrame:{value:bounds},ctAxis:{value:axis},ctTaper:{value:taper},
      ctBanks:{value:new T.Vector4(...(bands||[0,0,0,0]))}})
    s.vertexShader='varying vec2 ctXZ;\n'+s.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       ctXZ=(modelMatrix*vec4(transformed,1.)).xz;
    `)
    s.fragmentShader=`
      uniform vec4 ctFrame,ctBanks;
      uniform vec2 ctAxis;
      uniform float ctTaper;
      varying vec2 ctXZ;
    `+s.fragmentShader.replace('#include <color_fragment>',`
       #include <color_fragment>
       vec2 P=ctXZ-ctFrame.xy;
       mat2 worldToLawn=mat2(ctAxis.x,-ctAxis.y,ctAxis.y,ctAxis.x);
       vec2 uv=worldToLawn*P;
       vec2 edge=ctFrame.zw-abs(uv);
       edge.x-=ctTaper*(uv.y+ctFrame.w);
       float wearEdge=min(edge.x,edge.y);
       // Flanking strips can share the main lawn's scan, draw and
       // metre-scale UVs. Their shaded edges wear independently.
       bool bank=ctBanks.z>0. && edge.x<-.10;
       if(bank)wearEdge=min(ctBanks.z-min(abs(abs(uv.x)-ctBanks.x),abs(abs(uv.x)-ctBanks.y)),ctBanks.w-abs(uv.y));
       vec2 n;
       vec3 tint=ctMown(uv,worldToLawn*(cameraPosition.xz-ctXZ),
         dFdx(uv),dFdy(uv),wearEdge,ctTaper>0. ? .35 : .72,n);
       n=n*worldToLawn;
       diffuseColor.rgb=tint*(bank?vec3(.78,.831,.665):vec3(1.));
    `).replace('#include <normal_fragment_maps>',`
       normal=normalize(normal+mat3(viewMatrix)*vec3(n.x,0.,n.y)*.793);
    `)
    window.CityLawnSurface(k,s)
 }
 fields.set(tag,mat)
 return mat
}
})()
