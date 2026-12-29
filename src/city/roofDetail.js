// NYC OTI 2024 plate residuals, © City of New York, CC BY 4.0.
// Source, changes and coverage are in research/roof-detail.md.
;(()=>{
 'use strict'
 const source=`
 uniform sampler2D rdMap;
 uniform vec4 rdAxes[4];
 uniform vec2 rdCenters[4];
 uniform float rdStrength;
 float roofDetailAt(vec2 worldXZ){
   // Ordered south to north. No texture repeat or cross-patch filtering.
   int id=worldXZ.y>1480.?0:worldXZ.y>0.?1:worldXZ.y> -3400.?2:3;
   vec2 site=worldXZ-rdCenters[id];
   vec4 m=rdAxes[id];
   vec2 q=vec2(dot(site,m.xy),dot(site,m.zw));
   vec2 uv=q*.5+.25+vec2(id==1||id==3?.5:0.,id>1?.5:0.);
   vec2 dx=dFdx(uv),dy=dFdy(uv);
   float edge=max(abs(q.x),abs(q.y));
   float pixel=max(length(dx),length(dy))*832.;
   if(edge>.494||rdStrength==0.||pixel>4.)return 1.;
   float v=textureGrad(rdMap,uv,dx,dy).r;
   float fade=(1.-smoothstep(.479,.494,edge))*(1.-smoothstep(1.5,4.,pixel));
   return 1.+(v*(255./256.)-.5)*fade*rdStrength;
 }
 uniform sampler2D rdLibrary;
 uniform float rdAppearance;
 float roofDetailAt(vec2 worldXZ,vec3 pigment){
   // Preserve the measured field right through its neutral samples and
   // courtyard holes. Crossfade to the material library outside its edge.
   int id=worldXZ.y>1480.?0:worldXZ.y>0.?1:worldXZ.y> -3400.?2:3;
   vec2 site=worldXZ-rdCenters[id];
   vec4 m=rdAxes[id];
   vec2 q=vec2(dot(site,m.xy),dot(site,m.zw));
   float border=max(abs(q.x),abs(q.y));
   float weight=smoothstep(.495,.52,border)*rdAppearance;
   float measured=roofDetailAt(worldXZ);
   vec2 dx=dFdx(worldXZ),dy=dFdy(worldXZ);
   float pixel=max(length(dx),length(dy));
   if(weight<.001||pixel>=5.5)return measured;
   // Color is already a confidence blend of BIN observations and fallback.
   // Interpolate classes softly so the skyline's 8-bit colors are stable.
   float luminance=dot(pigment,vec3(.2126,.7152,.0722));
   vec3 w=smoothstep(vec3(.085,.228,.416),vec3(.177,.327,.614),vec3(luminance));
   vec4 blend=vec4(1.-w.x,w.x-w.y,w.y-w.z,w.z);
   // Two independent physical scales and offsets break the repeat on
   // long buildings. Retain a relatively subtle response on dark roofs.
   float phase=floor(sqrt(max(.0,pigment.g))*23.+.5);
   vec2 offset=fract(phase*vec2(.2831,.6149));
   mat2 a=mat2(.998,.063,-.063,.998)*((.823+.527*offset.x)/192.);
   mat2 b=mat2(1.63,.108,-.023,.363)*((.733+.45*offset.y)/192.);
   vec4 s=textureGrad(rdLibrary,a*worldXZ+offset,a*dx,a*dy);
   vec4 t=textureGrad(rdLibrary,b*worldXZ-offset.yx,b*dx,b*dy);
   float residual=(dot(blend,s*.793+t*.472)*(255./256.)-.6325);
   float rolloff=smoothstep(.327,.737,luminance)*.192;
   float grain=clamp(residual,-.409,.339)*(.89+w.x*.112);
   return measured+weight*((1.-smoothstep(1.7,5.5,pixel))*grain-rolloff);
 }
 `
 window.CityRoofDetail=function(k){
   if(k.roofDetail)return k.roofDetail
   const T=k.T,axes=new Float32Array(16),centers=new Float32Array(8)
   const disabled=new URLSearchParams(location.search).has('plainRoofs')
   let values,disposed=false
   function texture(bytes,n){
     const t=new T.DataTexture(bytes,n,n,T.RedFormat)
     t.name='NYC / localized roof coating'
     t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter
     t.generateMipmaps=true;t.needsUpdate=true
     return t
   }
   const uniforms={
     rdStrength:{value:0},rdMap:{value:texture(new Uint8Array([128]),1)},
     rdAppearance:{value:0},rdLibrary:{value:null},
     rdAxes:{value:axes},rdCenters:{value:centers}
   }
   uniforms.rdLibrary.value=uniforms.rdMap.value
   const swatches=disabled?Promise.resolve(null):fetch('data/roof-swatches.bin').then(async r=>{
     if(!r.ok||!globalThis.DecompressionStream)return null
     const packed=await r.arrayBuffer()
     if(new DataView(packed).getUint32(0)!==0x52535731)throw Error('Invalid RSW1 header')
     const stream=new Blob([packed.slice(4)]).stream().pipeThrough(new DecompressionStream('deflate'))
     const data=new Uint8Array(await new Response(stream).arrayBuffer())
     if(data.length!==192*192*4)throw Error('Unexpected RSW1 dimensions')
     return data
   }).catch(e=>{console.warn('Roof swatches unavailable',e.message);return null})
   const ready=disabled?Promise.resolve(false):fetch('data/roof-detail.bin').then(async r=>{
     if(!r.ok||!globalThis.DecompressionStream)return false
     const packed=await r.arrayBuffer(),view=new DataView(packed)
     if(view.getUint32(0)!==0x52444631||view.getUint16(4,true)!==832||
        view.getUint16(6,true)!==4)throw Error('Invalid RDF1 header')
     const stream=new Blob([packed.slice(104)]).stream().pipeThrough(new DecompressionStream('deflate'))
     const data=new Uint8Array(await new Response(stream).arrayBuffer())
     if(data.length!==832*832)throw Error('Unexpected RDF1 dimensions')
     const coating=await swatches
     if(disposed)return false
     for(let i=0;i<4;i++){
       for(let j=0;j<2;j++)centers[2*i+j]=view.getFloat32(8+i*24+j*4,true)
       for(let j=0;j<4;j++)axes[4*i+j]=view.getFloat32(16+i*24+j*4,true)
     }
     values=data
     uniforms.rdMap.value.dispose()
     uniforms.rdMap.value=texture(data,832)
     uniforms.rdLibrary.value=uniforms.rdMap.value
     if(coating){
       const t=new T.DataTexture(coating,192,192,T.RGBAFormat)
       t.name='NYC / membrane swatches'
       t.wrapS=t.wrapT=T.RepeatWrapping
       t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter
       t.generateMipmaps=true;t.needsUpdate=true
       uniforms.rdLibrary.value=t
       uniforms.rdAppearance.value=1
     }
     uniforms.rdStrength.value=1
     return true
   }).catch(e=>{console.warn('Roof detail unavailable',e.message);return false})
   function install(shader){
     if(shader.uniforms.rdMap)return
     Object.assign(shader.uniforms,uniforms)
     shader.fragmentShader=source+shader.fragmentShader
   }
   // A bounded placement preference, never a semantic classification.
   // Use only variation around candidate sites already inside the same
   // modelled plate. No data or weak variation leaves placement unchanged.
   function zone(x,z){
     if(!values)return -1
     const j=z>1480?0:z>0?1:z>-3400?2:3
     return Math.abs(x-centers[j*2])<349&&Math.abs(z-centers[j*2+1])<349?j:-1
   }
   function site(x,z,ux,uz){
     const j=zone(x,z)
     if(j===-1)return null
     const a=axes[4*j]*416,b=axes[4*j+1]*416,c=axes[4*j+2]*416,d=axes[4*j+3]*416
     x-=centers[2*j];z-=centers[2*j+1]
     const ix=a*x+b*z+208,iz=c*x+d*z+208
     const xx=a*ux+b*uz,xz=-a*uz+b*ux,zx=c*ux+d*uz,zz=-c*uz+d*ux
     const offset=416*((j%2)+(j>>1)*832)
     return (u,v)=>{
       const x=Math.floor(ix+u*xx+v*xz),z=Math.floor(iz+u*zx+v*zz)
       if(x<2||z<2||x>413||z>413)return 0
       const p=offset+x+832*z
       return Math.abs(values[p]-128)+Math.abs(values[p-1]-values[p+1])+
         Math.abs(values[p-832]-values[p+832])
     }
   }
   function dispose(){
     if(disposed)return
     disposed=true;uniforms.rdStrength.value=0;uniforms.rdAppearance.value=0
     if(uniforms.rdLibrary.value!==uniforms.rdMap.value)uniforms.rdLibrary.value.dispose()
     uniforms.rdMap.value.dispose();values=null
   }
   const result={ready,install,dispose,zone,site,strength:uniforms.rdStrength,appearance:uniforms.rdAppearance}
   k.roofDetail=result
   return result
 }
})()
