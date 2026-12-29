'use strict'
;(()=>{
 const PI=Math.PI
 async function load(bytes){
  const info=new DataView(bytes)
  if(info.getUint32(0)!==0x50483031)throw Error('Invalid skylight data')
  const w=info.getUint16(4,true),h=info.getUint16(6,true),n=w*h
  const url=new Blob([new Uint8Array(bytes,12)])
  const rgb=new Uint8Array(await new Response(url.stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer())
  if(rgb.length!==n*3)throw Error('Invalid encoded skylight')
  const rgba=new Uint8Array(n*4)
  for(let i=0;i<n;i+=w){
    let r=0,g=0,b=0
    for(let j=i;j<i+w;j++){
      rgba[4*j]=r+=rgb[j]
      rgba[4*j+1]=g+=rgb[j+n]
      rgba[4*j+2]=b+=rgb[j+n+n]
      rgba[4*j+3]=255
    }
  }
  return {w,h,rgba,u0:(info.getUint16(8,true)+.5)/w,v0:(info.getUint16(10,true)+.5)/h}
 }
 // The sky image is illuminated from 47.9 degrees. Match both the model sun
 // and the source horizon without changing the direction of the cast shadows.
 // The PMREM depends on the ambient pixels, their orientation and Three's
 // cube packing. Regenerate with node sources/irradiance.cjs on any change.
 function digest(u16){
  let n=2166136261
  for(const v of u16)n=Math.imul(n^v,16777619)
  return n>>>0
 }
 async function cached(T){
  const res=await fetch('data/irradiance.bin')
  if(!res.ok)return null
  const bytes=await res.arrayBuffer(),meta=new DataView(bytes)
  const w=meta.getUint16(4,true),h=meta.getUint16(6,true)
  if(meta.getUint32(0)!==0x43495631||w!==336||h!==256||meta.getUint32(8,true)!==+T.REVISION)return null
  const packed=new Blob([new Uint8Array(bytes,16)])
  const raw=new Uint16Array(await new Response(packed.stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer())
  if(raw.length!==w*h*4)return null
  return {raw,w,h,signature:meta.getUint32(12,true)}
 }

 // The fourth channel shares the existing trilinear sampler and mip chain.
 // Relative overcast luminance was extracted by sources/cloudlight.cjs.
 async function cloudField(){
   const res=await fetch('data/cloudlight.bin')
   if(!res.ok)return null
   const bytes=await res.arrayBuffer(),info=new DataView(bytes)
   if(info.getUint32(0)!==0x434c4431||info.getUint16(4,true)!==1024||info.getUint16(6,true)!==256)return null
   const packed=new Blob([new Uint8Array(bytes,8)])
   const pixels=new Uint8Array(await new Response(packed.stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer())
   if(pixels.length!==1024*256)return null
   for(let i=0;i<pixels.length;i+=1024)for(let j=i+1;j<i+1024;j++)pixels[j]+=pixels[j-1]
   return pixels
 }
 function fillWeather(rgba,w,h,sky){
   if(!sky||w!==2048||h!==512){
     for(let p=3;p<rgba.length;p+=4)rgba[p]=122
     return
   }
   for(let y=0;y<256;y++){
     const row=y*1024,next=Math.min(255,y+1)*1024
     for(let x=0,p=8*w*y+3;x<1024;x++,p+=8){
       const nx=(x+1)&1023,a=sky[row+x],b=sky[row+nx],c=sky[next+x],d=sky[next+nx]
       rgba[p]=a
       rgba[p+4]=(a+b+1)>>1
       rgba[p+w*4]=(a+c+1)>>1
       rgba[p+w*4+4]=(a+b+c+d+2)>>2
     }
   }
 }

 // A single low-resolution light field replaces individual distant lights.
 // Red measures integrated flux in a ten metre cell. Green follows survey
 // height so the same pool cannot light a roof or the underside of a bridge.
 async function streetField(T){
   const res=await fetch('data/lampfield.bin')
   if(!res.ok)return null
   const bytes=await res.arrayBuffer(),info=new DataView(bytes)
   const n=info.getUint32(4,true),count=info.getUint32(8,true)
   if(info.getUint32(0)!==0x4c4d5031||n>100000||count>n||!count)return null
   const packed=new Blob([new Uint8Array(bytes,12)])
   const data=new DataView(await new Response(packed.stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer())
   if(data.byteLength!==n*6)return null
   const w=640,h=2144,map=new Uint8Array(w*h*2)
   const positions=new Float32Array(count*3),colors=new Uint8Array(count*3)
   const palette=[[0,0,0],[255,173,92],[255,127,56],[255,95,29],[233,225,204]]
   let j=0,z=-18560
   for(let i=0;i<n;i++){
     const x=data.getUint16(i*2,true)*.25-3840
     z+=data.getUint16((i+n)*2,true)*.5
     const y=data.getUint8(i+n*4),tone=data.getUint8(i+n*5)
     const ground=Math.max(0,y-(tone?16:0))
     if(!palette[tone]||x>2560||z>2880)return null
     if(tone){
       if(j>=positions.length)return null
       positions[j]=x;positions[j+1]=y*.5-4;positions[j+2]=z
       colors.set(palette[tone],j);j+=3
     }
     const u=(x+3840)*.1,v=(z+18560)*.1,a=Math.floor(u),b=Math.floor(v)
     for(let row=b-2;row<=b+2;row++)for(let col=a-2;col<=a+2;col++){
       if(row<0||row>=h||col<0||col>=w)continue
       const dx=col+.5-u,dz=row+.5-v,r2=dx*dx+dz*dz
       // Crossing signals stand in for unrecorded corner lighting. They
       // cast much less light and never create a false point emitter.
       const power=Math.round((tone?233:71)*Math.exp((tone?-.786:-.643)*r2))
       if(power<2)continue
       const p=(col+row*w)*2,prior=map[p],total=power+prior
       map[p]=Math.min(255,total)
       map[p+1]=Math.round((map[p+1]*prior+power*ground)/total)
     }
   }
   if(j!==positions.length)return null
   const field=new T.DataTexture(map,w,h,T.RGFormat)
   field.name='Manhattan · street glow and grade'
   field.magFilter=field.minFilter=T.LinearFilter
   field.needsUpdate=true
   return {field,positions,colors}
 }

 // A single depth-tested draw for the distant light heads. The transition
 // follows city/night.js near halos. Preserve the lens surface ID in alpha.
 function streetGlints(k,state,street){
   const {scene,T}=k
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.BufferAttribute(street.positions,3))
   g.setAttribute('lampTint',new T.BufferAttribute(street.colors,3,true))
   const mist={value:0}
   const m=new T.ShaderMaterial({
     name:'Distant streetlights',transparent:true,depthWrite:false,
     blending:T.CustomBlending,blendEquation:T.AddEquation,
     blendSrc:T.OneFactor,blendDst:T.OneFactor,
     blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,
     uniforms:{nyNight:state.uniforms.nyNight,mist},
     vertexShader:`
       #include <common>
       #include <logdepthbuf_pars_vertex>
       uniform float nyNight,mist;
       attribute vec3 lampTint;
       varying vec3 tint;
       void main(){
         vec4 view=viewMatrix*vec4(position,1.);
         float d=-view.z;
         float rangeFade=smoothstep(128.,190.,d);
         float fade=rangeFade*(1.-smoothstep(1450.,3800.,d));
         float a=mist*d;
         float fog=exp(-a*a);
         // A lamp head seen from above presents its housing to the eye.
         float height=smoothstep(-.14,.25,(cameraPosition.y-position.y)/max(1.,d));
         float power=smoothstep(.093,.83,nyNight)*fade*fog;
         tint=lampTint*(.997-.484*height)*power/(1.+d*d*.00000129);
         gl_Position=projectionMatrix*view;
         gl_PointSize=2.66+1.81*(1.-smoothstep(137.,580.,d));
         #include <logdepthbuf_vertex>
       }
     `,
     fragmentShader:`
       #include <common>
       #include <logdepthbuf_pars_fragment>
       varying vec3 tint;
       void main(){
         #include <logdepthbuf_fragment>
         vec2 p=gl_PointCoord-.5;
         float r=dot(p,p);
         float lamp=exp2(-48.*r)+.145*exp2(-17.*r);
         gl_FragColor=vec4(tint*lamp,0.);
         #include <tonemapping_fragment>
         #include <colorspace_fragment>
       }
     `
   })
   const points=new T.Points(g,m)
   points.name='Manhattan · distant streetlights'
   points.matrixAutoUpdate=false
   points.visible=false;points.renderOrder=5
   scene.add(points)
   state.lampField={value:street.field}
   state.streetGlints=points
   state.streetMist=mist
 }

 // r160 has no scene.environmentIntensity. Tint the small cached PMREM
 // only when the light changes appreciably. A lookup per half-float keeps
 // interpolation in linear light and leaves material variants untouched.
 function tintProbe(T,texture){
   const original=texture.image.data.slice(),pixels=texture.image.data
   // Convert only the half-float interval occupied by this bake.
   // Alpha stays untouched and zero texels keep their zero lookup.
   let start=0xffff,end=0
   for(let j=0;j<original.length;j++){
     const v=original[j]
     if((j&3)===3||!v)continue
     if(v<start)start=v
     if(v>end)end=v
   }
   const value=new Float32Array(end+1)
   for(let i=start;i<=end;i++)value[i]=T.DataUtils.fromHalfFloat(i)
   const lookup=new Uint16Array(end+1),gain=[-1,-1,-1]
   const half=T.DataUtils.toHalfFloat
   return (r,g,b)=>{
     let changed=false
     for(let c=0;c<3;c++){
       const scale=c===0?r:c===1?g:b
       if(Math.abs(gain[c]-scale)<.003+.027*scale)continue
       gain[c]=scale
       for(let i=start;i<=end;i++)lookup[i]=half(value[i]*scale)
       for(let j=c;j<pixels.length;j+=4)pixels[j]=lookup[original[j]]
       changed=true
     }
     if(changed)texture.needsUpdate=true
   }
 }
 const clamp=x=>Math.max(0,Math.min(1,x))
 const smooth=(x,a,b)=>{const u=clamp((x-a)/(b-a));return u*u*(3-2*u)}
 const mix=(a,b,t)=>a+(b-a)*t
 // Three's built-in fog chunk runs after output conversion. When drawing
 // straight to the display, pass it the same ACES fit used by the sky.
 // The HDR pass already applies its curve after the fog. Custom water
 // and skyline shaders receive the original linear daylight.fog as well.
 const fitChannel=x=>(x*(x+.0245786)-.000090537)/(x*(.983729*x+.432951)+.238081)
 function displayFog(out,source,exposure){
   const {r,g,b}=source,gain=exposure/.6
   const a=fitChannel(gain*(.59719*r+.35458*g+.04823*b))
   const c=fitChannel(gain*(.076*r+.90834*g+.01566*b))
   const d=fitChannel(gain*(.0284*r+.13383*g+.83777*b))
   return out.setRGB(clamp(1.60475*a-.53108*c-.07367*d),
     clamp(-.10208*a+1.10813*c-.00605*d),clamp(-.00327*a-.07276*c+1.07602*d))
 }
 // Linear radiance near the skyline, at the zenith and in the urban haze.
 // The knots are solar elevations, shared at sunrise and sunset. Slow bends
 // through civil twilight keep the cool anti-solar sky above the warm band.
 const skyStops=[
   // degrees    horizon               zenith                haze                ambient ratio
   [-12, .019,.025,.044,     .003,.007,.016,      .011,.016,.030,     .069,.087,.134],
   [ -8, .046,.063,.112,     .007,.016,.045,      .022,.031,.065,     .104,.139,.218],
   [ -4, .126,.141,.211,     .021,.049,.133,      .077,.076,.125,     .208,.261,.395],
   [  0, .286,.213,.211,     .032,.076,.186,      .155,.124,.137,     .414,.435,.547],
   [  5, .348,.273,.234,     .039,.090,.205,      .224,.178,.159,     .627,.614,.666],
   [ 15, .326,.314,.307,     .043,.099,.226,      .233,.211,.205,     .818,.788,.822],
   [ 36, .274,.308,.343,     .041,.098,.224,      .181,.212,.254,     .961,.959,.958],
   [ 58, .249,.291,.335,     .034,.085,.209,      .164,.203,.251,    1.00,1.00,1.00]
 ]
 function atmosphere(k,reference,bake){
   const {T,scene,sun}=k
   const sunDir=reference.clone(),solar=reference.clone(),moon=new T.Vector3(),lastDir=reference.clone()
   const horizon=new T.Color(),zenith=new T.Color(),fog=new T.Color(),skyLight=new T.Color()
   const corona=new T.Color(),sunColor=new T.Color(),fill=new T.Color(),ground=new T.Color()
   const cloudTint=new T.Color(),stormTint=new T.Color(),dust=new T.Color(),gray=new T.Color()
   const midtown=new T.Vector3(),downtown=new T.Vector3()
   const drift=new T.Vector2(),hemi=scene.children.find(o=>o.isHemisphereLight)
   const latitude=40.72254*PI/180,theta=window.CityGeo?.theta??Math.atan2(.5387,.8425)
   // Axis in the local Greene Street frame, with +Y vertical and –Z uptown.
   // Zero phase is the exact vector baked into sun.bin and radiance.bin.
   const pole=new T.Vector3(-Math.sin(theta)*Math.cos(latitude),Math.sin(latitude),-Math.cos(theta)*Math.cos(latitude))
   const uniforms={
     nySunDir:{value:sunDir},nySolar:{value:solar},nyMoon:{value:moon},
     nyMidtown:{value:midtown},nyDowntown:{value:downtown},
     nyDay:{value:1},nyDusk:{value:0},nyNight:{value:0},nyDirect:{value:1},nyCloud:{value:0},
     nyHorizon:{value:horizon},nyZenith:{value:zenith},nyFog:{value:fog},nySkyLight:{value:skyLight},
     nyCorona:{value:corona},nyCloudTint:{value:cloudTint},nyStormTint:{value:stormTint},
     nyBaked:{value:1},nyDrift:{value:drift},nyAltitude:{value:0},nyHaze:{value:0},nyRoom:{value:0}
   }
   const state={
     uniforms,sunDir,solar,moon,horizon,zenith,fog,skyLight,update,
     day:1,dusk:0,night:0,direct:1,bakeWeight:1,hour:14.5,cloud:0,
     installLens:shader=>installLens(shader,state,k.night?.uniforms?.nxOrigin)
   }
   let phase=0,priorDensity=-1,baseDensity=0,interior=0
   function update(time,dt,atmos,dir){
     const a=atmos||k.atmosphere||{}
     const hour=Number.isFinite(a.hour)?a.hour:14.5
     const rain=clamp(a.rain||0),haze=clamp(a.haze||0)
     const cloud=1-(1-clamp(a.cloud||0))*(1-.93*rain)
     const weather=clamp(cloud*.82+.17*rain+.20*haze)
     const wind=k.weather?.velocity
     const breeze=wind?Math.hypot(wind.x,wind.y):2.8*(a.wind??1)
     phase+=Math.min(.18,Math.max(0,dt||0))*breeze/2560
     // Advect the cloud plane. Keep the sun, moon and stars independent.
     const travel=.49*Math.sin(phase),cross=.26*(1-Math.cos(phase))
     drift.set(.914*travel-.406*cross,.406*travel+.914*cross)
     solar.copy(reference).applyAxisAngle(pole,(14.5-hour)*PI/12)
     const alt=Math.asin(Math.max(-1,Math.min(1,solar.y)))*180/PI
     moon.copy(solar).negate().applyAxisAngle(pole,-.29)
     const day=smooth(alt,-9,13),night=1-smooth(alt,-4,9)
     const dusk=smooth(alt,-10,-1)*(1-smooth(alt,3,22))
     const golden=smooth(alt,-4,1)*(1-smooth(alt,1,23))
     const low=smooth(alt,-1.2,3.2)
     const air=1-.91*cloud*cloud-.07*cloud
     const direct=low*air*(1-.29*haze)*(.68+.32*smooth(alt,0,29))
     const silver=.46*smooth(-alt,1,9)*(1-.78*cloud)
     // A very shallow key produces unstable page-long shadows. Fade to a
     // dim moon key only after the last direct sunlight has disappeared.
     sunDir.copy(alt< -1.2?moon:solar)
     if(sunDir.y<.05){sunDir.y=.05;sunDir.normalize()}
     if(dir)dir.copy(sunDir)
     if(lastDir.distanceToSquared(sunDir)>1.6e-7){
       lastDir.copy(sunDir)
       k.shadowDirty=true
     }
     const bakeWeight=1-smooth(solar.distanceToSquared(reference),.000006,.00185)
     state.hour=hour;state.elevation=alt
     state.day=uniforms.nyDay.value=day;state.night=uniforms.nyNight.value=night
     state.dusk=uniforms.nyDusk.value=dusk;state.direct=uniforms.nyDirect.value=direct
     state.cloud=uniforms.nyCloud.value=cloud;state.bakeWeight=uniforms.nyBaked.value=bakeWeight
     uniforms.nyHaze.value=haze
     let i=1
     while(i<skyStops.length-1&&skyStops[i][0]<alt)i++
     const lower=skyStops[i-1],upper=skyStops[i],t=clamp((alt-lower[0])/(upper[0]-lower[0]))
     const sample=(q,j)=>q.setRGB(mix(lower[j],upper[j],t),mix(lower[j+1],upper[j+1],t),mix(lower[j+2],upper[j+2],t))
     sample(horizon,1);sample(zenith,4);sample(fog,7);sample(skyLight,10)
     const blueHour=smooth(alt,-11,-5)*(1-smooth(alt,-4,2))
     const elevation=k.eye?k.eye.y-(k.height?.(k.eye.x,k.eye.z)||0):0
     const aerial=uniforms.nyAltitude.value=smooth(elevation,28,245)
     const weight=.61*haze+.78*weather-.4*haze*weather
     gray.setRGB(.237,.266,.304).multiply(skyLight)
     fog.lerp(gray,clamp(weight)).multiplyScalar(1-.135*aerial)
     horizon.lerp(gray,clamp(weight)*.8).multiplyScalar(1-.063*aerial)
     zenith.lerp(gray,.49*weather+.28*haze)
     if(night>.001){
       // Follow the two broad concentrations of city light. The third
       // component is an apparent radius that narrows with distance.
       const x=k.eye?.x||0,z=k.eye?.z||0
       midtown.set(-735-x,-3830-z,1900).normalize()
       downtown.set(205-x,1480-z,1220).normalize()
       const mist=night*(1-day)*(.33+.46*weather)*(midtown.z+downtown.z)
       fog.r+=.0052*mist;fog.g+=.00255*mist;fog.b+=.0012*mist
     }
     if(scene.fog){
       // main.js supplies a fresh geographical visibility for city streets,
       // the park, open water and the telescope on every simulation tick.
       const f=scene.fog
       if(f.density!==priorDensity)baseDensity=f.density||0
       const humidity=(.00012*dusk+.00014*cloud+.00091*haze+.00106*rain)*(1-.36*aerial)
       // Low west-side views can be a kilometre offshore while still
       // sharing a street's latitude. Thin only the local canyon veil,
       // leaving rain, weather haze and the Upper Bay sightline intact.
       let density=baseDensity
       if(elevation<193&&k.eye&&(k.flying||k.passenger||k.skiff||k.scope)){
         const d=k.world?.water?.shoreDistance?.(k.eye,time)||0
         const channel=smooth(d,18,532)*(1-smooth(d,1250,1910))*(1-smooth(elevation,62,193))
         const coast=(.000173+.000036*aerial)*(k.scope?.683:1)
         density=mix(density,Math.min(density,coast),channel)
       }
       f.density=priorDensity=Math.hypot(density*(.94-.146*aerial-.12*night),humidity)
       if(k.renderer)k.renderer.toneMappingExposure=1.1+(k.eco?.62:.28)*night*(1-interior)
       if(k.eco&&k.renderer?.toneMapping===T.ACESFilmicToneMapping)displayFog(f.color,fog,k.renderer.toneMappingExposure)
       else f.color.copy(fog)
     }
     if(state.streetGlints){
       state.streetGlints.visible=night>.093
       state.streetMist.value=scene.fog?.density||0
     }
     skyLight.multiplyScalar(1-.13*weather-.095*rain)
     corona.setRGB(.154+.71*dusk,.145+.20*dusk,.143-.066*dusk)
       .multiplyScalar((1-.94*weather)*(day+.29*blueHour))
     cloudTint.setRGB(.934+.19*dusk,.958-.20*dusk,1.015-.33*dusk).multiply(skyLight)
     stormTint.setRGB(.228,.262,.309).multiply(skyLight).multiplyScalar(1-.27*rain)
     // Sodium and warm window spill on the underside of rain cloud.
     dust.setRGB(.0096,.0041,.001).multiplyScalar(night)
     stormTint.add(dust);cloudTint.add(dust)
     state.displays?.update(time,day,aerial)
     state.disc?.update(direct,cloud,aerial)
     if(bake||!sun||!hemi)return
     // Preserve room readability when sky exposure is low. Use the same
     // roofed-space query as the street reflections, with an eased crossing.
     const roof=!k.flying&&k.eye&&(elevation<.18||k.world?.marks?.roofed?.(k.eye.x,k.eye.z)||
       k.world?.water?.piers?.covered?.(k.eye.x,k.eye.z))
     const indoor=roof?1:0
     interior+=((dt>0&&dt<.16)?1-Math.exp(-dt*9):1)*(indoor-interior)
     uniforms.nyRoom.value=interior
     const warmth=1-smooth(alt,4,37)
     sunColor.setRGB(1.,.864-.257*warmth-.229*golden,.716-.32*warmth-.237*golden)
     sunColor.lerp(gray.setRGB(.902,.931,.974),weather*.67)
     if(alt< -1.2)sunColor.setRGB(.489,.683,1.)
     sun.color.copy(sunColor)
     sun.intensity=(k.eco?4.39:4.98)*direct+silver
     fill.setRGB(.541,.719,1.).multiply(skyLight)
     ground.setRGB(.774,.595,.432).multiply(skyLight)
     ground.r*=1+.19*golden
     fill.lerp(gray.setRGB(.85,.816,.754),interior*(.13+.61*night))
     ground.lerp(gray.setRGB(.795,.688,.542),interior*(.13+.65*night))
     hemi.color.copy(fill)
     hemi.groundColor.copy(ground)
     // Open the street shadows after sunset. A gentler response aloft
     // preserves separation between dark roofs and illuminated windows.
     const nightFill=night*(1-interior)*(1-.61*aerial)
     hemi.intensity=(k.eco?1.184:.922)*(1-.169*aerial+.57*weather+.08*interior+3.3*nightFill)
     if(state.tintProbe){
       const spec=.818-.143*aerial+.11*weather+2.1*nightFill
       state.tintProbe(skyLight.r*spec+interior*.33*night,skyLight.g*spec+interior*.29*night,skyLight.b*spec+interior*.23*night)
     }
   }
   return state
 }


 // The distant clipping shell in the post pass and the sky share this
 // gradient, including the much warmer side of the horizon at sunset.
 const airShader=`
   uniform float nyDay,nyNight,nyDusk,nyDirect,nyCloud,nyBaked,nyAltitude,nyHaze,nyRoom;
   uniform vec3 nySkyLight,nySunDir,nySolar,nyMoon,nyHorizon,nyFog,nyZenith,nyCorona,nyCloudTint,nyStormTint;
   uniform vec3 nyMidtown,nyDowntown;
   float nyGlow(vec3 r){
     if(nyNight<.52)return 0.;
     vec2 v=max(vec2(0.),vec2(dot(r.xz,nyMidtown.xy),dot(r.xz,nyDowntown.xy)));
     vec2 radius=vec2(nyMidtown.z,nyDowntown.z);
     vec2 arc=radius*radius*(.58+.42*radius)/max(vec2(.014),1.-v*v);
     return (max(arc.x,arc.y)+.44*min(arc.x,arc.y))*smoothstep(.52,1.,nyNight)*(1.-nyDay);
   }
   vec3 nyAirField(vec3 r,float facing,float urban){
     float y=max(0.,r.y);
     float low=exp2(-(4.68+(1.06+.61*nyAltitude)*nyDay)*y);
     vec3 sky=mix(nyZenith,nyHorizon,low);
     sky+=vec3(.0,.009,.034)*(4.*low*(1.-low)*nyDay*(1.-nyCloud));
     sky=mix(sky,nyFog,.192*smoothstep(.005,.078,-r.y));
     float lobe=facing*facing*facing;
     float blush=nyDusk*(1.-nyCloud)*exp2(-7.9*y);
     // A narrow orange band near the setting sun, rose-coloured haze
     // across the side streets and cooler air opposite the sun.
     sky+=vec3(.27,.049,.011)*blush*lobe;
     sky+=nyCorona*lobe*mix(.85,low,nyDusk);
     if(nyDusk>.025&&nySolar.y<.149){
       // The anti-solar arc rises as the sun sets. A rose band of
       // scattered light sits above the cooler shadow of the Earth.
       float behind=max(0.,-dot(r,nySolar));
       float shadow=max(0.,-nySolar.y);
       float arc=.065+.74*shadow;
       float t=(y-arc)/(.052+.215*shadow);
       float power=smoothstep(-.179,-.082,nySolar.y)*(1.-smoothstep(.018,.149,nySolar.y));
       power*=behind*behind*nyDusk*(1.-nyCloud)*(1.-.68*nyHaze);
       sky*=1.-vec3(.18,.091,.018)*power*(1.-smoothstep(.012,arc,y));
       sky+=vec3(.096,.026,.012)*power*exp2(-1.11*t*t);
     }
     sky+=vec3(.0128,.0061,.0021)*urban*low;
     return sky;
   }
   vec3 nyAir(vec3 r,float facing){return nyAirField(r,facing,nyGlow(r));}
 `
 const hemisphere=airShader+`
   uniform vec2 nyDrift;
   vec2 nySkyUV(vec3 ray,vec3 warp){
     // A slightly lower cloud deck broadens the clear zenith. Keep the
     // photographic cloud projection independent of the moving sun.
     ray.xz-=nyDrift*max(0.,ray.y);
     ray.y*=1.186;
     ray=normalize(ray);
     float pitch=acos(clamp(ray.y,0.,1.))*.63661977;
     float y=mix(pitch*warp.z/warp.y,warp.z+(pitch-warp.y)*(1.-warp.z)/(1.-warp.y),step(warp.y,pitch));
     return vec2(atan(ray.z,ray.x)*.159154943+warp.x,y);
   }
   vec3 nyAtmosphere(vec4 sampleSky,vec3 ray,out float transmission){
     float y=max(0.,ray.y);
     float shine=clamp(dot(ray,nySolar),0.,1.);
     float low=1.-smoothstep(.067,.245,y);
     float clear=1.-nyCloud;
     float urban=nyGlow(ray);
     vec3 c=nyAirField(ray,shine,urban);
     // Recover neutral cloud from the cooler clear sky in the log-radiance
     // capture. Compress its clipped solar spot so it cannot become a
     // second moving sun. Relative highlights and cloud shadows survive.
     vec3 photo=(exp2(sampleSky.rgb*6.)-1.)*.25;
     float gray=photo.r/max(.015,photo.b);
     float cloud=smoothstep(.627+.153*low-.218*nyCloud,.958+.037*low-.183*nyCloud,gray);
     float tone=.042+photo.g/(1.22+.86*photo.g);
     float shape=smoothstep(.028,.176,y);
     float veil=shape*cloud;
     float warm=nyDusk*pow(shine,3.)*clear;
     vec3 vapor=nyCloudTint*tone;
     vapor+=vec3(.301,.091,.027)*warm*(.51+.76*tone);
     // Thin cloud edges transmit part of the warm, backlit horizon.
     vapor=mix(vapor,max(vapor,c*vec3(.976,.838,.719)),nyDusk*shine*(1.-cloud*cloud));
     vapor+=vec3(.012,.007,.004)*nyNight*low;
     vapor+=vec3(.0086,.0046,.00187)*urban;
     c=mix(c,vapor,veil*(.784-.206*nyHaze));
     // The overcast layer is a second photographic sky sharing the same
     // trilinear fetch. Relight it from the active hour and cloud depth.
     vec3 blanket=nyStormTint*exp2((sampleSky.a-.50)*3.07);
     blanket+=vec3(.017,.007,.0024)*urban*(.37+.63*low);
     c=mix(c,blanket,smoothstep(.0,.98,nyCloud)*smoothstep(.0,.146,y));
     transmission=(1.-.72*veil)*clear*clear;
     // Soft scattering around the light is energy that reaches the glass
     // as well as the observer. Only the dome adds the direct emitter.
     float lobe=pow(shine,19.);
     float glow=(.313*lobe+1.61*lobe*lobe*lobe*lobe)*transmission;
     c+=mix(vec3(1.,.946,.792),vec3(1.,.423,.142),nyDusk)*glow*nyDay;
     return c;
   }
 `
 const diskShader=`
   vec3 nyStarHash(vec2 id){
     vec3 p=fract(id.xyx*vec3(.1019,.1067,.0941));
     p+=dot(p,p.yxz+33.53);
     return fract((p.xxy+p.yzz)*p.zyx);
   }
   vec3 nyLuminaries(vec3 ray,float transmission){
     float aa=max(.000016,.53*length(fwidth(ray)));
     float d=length(ray-nySolar);
     float sun=1.-smoothstep(.0047-aa,.0047+aa,d);
     vec3 color=mix(vec3(1.,.91,.724),vec3(1.,.496,.168),nyDusk);
     float rising=smoothstep(-.008,.006,ray.y);
     float source=rising*transmission*(sun*34.+2.64*exp2(-63.*d));
     vec3 surface=color*source;
     // Stereographic projection avoids a longitude seam and a clump of
     // stars at the pole. Integrate the bright core over a screen pixel.
     vec2 p=71.*ray.xz/(1.+max(0.,ray.y));
     float cell=max(.014,length(fwidth(p))*.41);
     if(nyNight>.005&&ray.y>-.006&&transmission>.004){
       float night=smoothstep(.52,1.,nyNight)*(1.-nyDay);
       float distanceToMoon=length(ray-nyMoon);
       float lunar=1.-smoothstep(.0058-aa,.0058+aa,distanceToMoon);
       vec3 moon=vec3(.737,.816,1.)*.129*exp2(-38.*distanceToMoon);
       if(lunar>0.){
         vec3 right=normalize(vec3(nyMoon.z,0.,-nyMoon.x));
         vec2 q=vec2(dot(ray,right),dot(ray,cross(nyMoon,right)))/.0058;
         float face=sqrt(max(0.,1.-dot(q,q)));
         float phase=clamp(.836*face+.531*q.x-.151*q.y,0.,1.);
         float ocean=.86-.18*cos(q.x*6.+sin(q.y*5.))*sin(q.y*7.);
         moon+=vec3(1.,.937,.856)*lunar*(.061+phase*ocean*2.96);
       }
       surface+=moon*night*transmission*rising;
       vec3 hash=nyStarHash(floor(p));
       vec2 star=fract(p)-.134-.732*hash.xy;
       float energy=max(0.,102.*(hash.z-.9902));
       float spot=exp2(-dot(star,star)/(cell*cell));
       float fade=smoothstep(.086,.48,ray.y)*transmission*night;
       vec3 tint=mix(vec3(.765,.853,1.),vec3(1.,.868,.707),hash.x);
       surface+=tint*fade*spot*energy*min(.91,.00072/(cell*cell));
     }
     return surface;
   }
 `

 // At 14:30 use the surveyed oblique height field. For other sun directions
 // follow a widening cone through the existing mipmapped vertical roof field.
 // The live shadow map still resolves the near street and all moving actors.
 const longSun=`
   float nyOcclusion(vec3 p){
     float occlusion=0.;
     vec2 start=(p.xz-roofGrid.xy)*roofGrid.zw;
     vec2 line=nySunDir.xz*roofGrid.zw;
     float dist=3.7;
     for(int i=0;i<15;i++){
       vec2 uv=start+line*dist;
       if(any(lessThan(uv,vec2(.001)))||any(greaterThan(uv,vec2(.999))))break;
       float surface=p.y+nySunDir.y*dist;
       if(surface>580.)break;
       float mip=clamp(float(i)*.198-.73,0.,2.24);
       float h=textureLod(roofMap,uv,mip).r;
       float reach=600.*h*h-surface;
       float radius=.95+.033*dist;
       occlusion=max(occlusion,smoothstep(.22-radius*.24,radius*1.75,reach));
       if(occlusion>.995)break;
       dist=dist*1.329+3.29;
     }
     return occlusion;
   }
   float nyShadow(vec3 point){
     float shadow=0.;
     if(nyBaked>.001){
       vec3 baked=vec3(-.395,1.18,.84);
       vec2 offset=(point.xz-baked.xz/baked.y*point.y-roofGrid.xy)*roofGrid.zw;
       if(all(greaterThan(offset,vec2(.0007)))&&all(lessThan(offset,vec2(.9993)))){
          vec2 cells=offset*vec2(textureSize(sunCast,0))-.5;
          float h=point.y+1.11;
          vec2 f=fract(cells);ivec2 s=ivec2(floor(cells));
          shadow=mix(mix(covered(s,h),covered(s+ivec2(1,0),h),f.x),
                     mix(covered(s+ivec2(0,1),h),covered(s+ivec2(1,1),h),f.x),f.y);
       }
     }
     if(nyBaked<.999)shadow=mix(nyOcclusion(point),shadow,nyBaked);
     return shadow;
   }
 `
 const streetSpill=`
   if(nyNight>.093&&z<4800.&&wet<2.){
     vec3 lampP=(cameraModel*vec4(p,1.)).xyz;
     if(lampP.y>-.35&&lampP.y<125.){
       vec2 lampUV=(lampP.xz+vec2(3840.,18560.))/vec2(6400.,21440.);
       vec2 field=textureLod(nyLampField,lampUV,0.).rg;
       // Match the footprint and recentered cells of the near field. A
       // camera above 228 m has no nearby grid in its view of the ground.
       vec2 gap=abs(lampP.xz-nyLampOrigin-vec2(192.));
       float farGrid=mix(smoothstep(145.,186.,max(gap.x,gap.y)),1.,smoothstep(192.,228.,z));
       float above=lampP.y+4.-field.g*127.5;
       float grade=smoothstep(-5.1,-1.47,above)*(1.-smoothstep(2.2,10.3,above));
       float surface=.253+.747*max(0.,(mat3(cameraModel)*n).y);
       float visible=exp(-mist*mist*z*z)*(1.-smoothstep(2640.,4800.,z));
       // Bright lamp cores tend toward neutral LED light. Lower-energy
       // spill is warmer where it bounces off brick and painted kerbs.
       float power=field.r*(1.416-.416*field.r)*farGrid*grade*surface*visible;
       vec3 lamp=mix(vec3(.179,.084,.037),vec3(.162,.136,.111),smoothstep(.086,.886,field.r));
       vec3 reflected=clamp(sqrt(max(vec3(.001),c))*4.28+.219,.08,1.18);
       c+=lamp*power*reflected*smoothstep(.093,.83,nyNight);
     }
   }
 `
 // Nighttime waterfront reflections. Use the actual linear scene so the
 // lights in the towers, boats and bridge spans survive in the ripples.
 // Trace five elevations through a narrow horizontal fan. Parallax is
 // measured from the water, including the downward offset of the camera.
 const harborMirror=`
   vec3 nyHarbor(vec3 base,vec3 p,float tag){
     vec3 delta=mat3(cameraModel)*p;
     float h=cameraModel[3].y+.42;
     float range=length(delta.xz);
     if(h<.08||h>650.||range<.81||abs(delta.y+h)>.42+.00084*range)return base;
     float slope=h/range;
     if(slope>.88)return base;
     mat3 basis=mat3(cameraModel);
     vec3 ahead=vec3(delta.x,0.,delta.z)/range;
     vec3 scan=ahead*basis;
     vec3 across=vec3(-ahead.z,0.,ahead.x)*basis;
     vec3 up=vec3(0.,1.,0.)*basis;
     if(scan.z>-.02)return base;
     // A horizon sample finds the opposing waterfront. The correction
     // inside the loop follows its depth back onto a particular building.
     vec2 horizon=.5-.5*scan.xy/(lens*scan.z);
     float z=depthAt(clamp(horizon,vec2(.002),vec2(.998)));
     float bank=z/-scan.z;
     if(z>nf.y-21.||bank<range+1.)bank=max(range*1.32,range+630.);
     float wave=clamp((tag-17.)*.5,-1.,1.);
     // At a grazing angle each row crosses several wavefronts while
     // neighbouring columns see the same crest. Integrate the measured
     // displacement along the crest, preserving the native vertical detail.
     vec2 span=vec2(px.x,0.);
     float left=textureLod(source,st-span,0.).a;
     float right=textureLod(source,st+span,0.).a;
     float dx=(left>14.5?left-tag:0.)+(right>14.5?right-tag:0.);
     float roll=wave+dx*mix(.155,.053,smoothstep(.052,.278,slope));
     float width=(.069+.031*nyCloud)*(1.+.205*abs(roll));
     float radius=.0052+.044*min(.48,slope);
     vec3 streak=vec3(0.);
     float dim=smoothstep(.17,.97,nyNight)*(1.-smoothstep(.31,.88,slope));
     // Close, steep views already have a hull reflection. The skyline
     // path can otherwise project a bright mast straight down its axis.
     dim*=1.-smoothstep(.31,.58,slope)*(1.-smoothstep(13.,41.,range));
     for(int i=0;i<5;i++){
       float k=i==0?0.:i==1?.63:i==2?-.49:i==3?1.44:-1.238;
       float elev=max(.0007,slope+width*(k+.328*roll));
       float swing=radius*(.843*roll+(i%2==0?-.56:.495)*k);
       vec3 ray=scan+up*elev+across*swing;
       vec3 offset=(scan-ray)*range-up*h;
       vec3 first=ray+offset/bank;
       if(first.z>-.006)continue;
       vec2 uv=.5-.5*first.xy/(lens*first.z);
       float depth=depthAt(uv);
       float dest=(offset.z+depth)/max(.02,-ray.z);
       if(depth>nf.y-13.||dest<range+1.)continue;
       vec3 hit=ray+offset/dest;
       if(hit.z>-.005)continue;
       uv=.5-.5*hit.xy/(lens*hit.z);
       // An initial ray may have struck the pier behind a nearby span.
       // Correct once more at the depth of the sampled source to avoid
       // a second copy of a bridge tower projected below its footing.
       float nextZ=depthAt(uv);
       float corrected=(offset.z+nextZ)/max(.02,-ray.z);
       if(nextZ>nf.y-13.||corrected<range+1.)continue;
       hit=ray+offset/corrected;
       if(hit.z>-.005)continue;
       uv=.5-.5*hit.xy/(lens*hit.z);
       float edge=max(abs(uv.x-.5),abs(uv.y-.5));
       if(edge>.499)continue;
       // A reflected office window can be subpixel even when its light
       // streak spans metres of water. Integrate across that footprint.
       vec2 a=uv-span*.684,b=uv+span*.684;
       // Either tap may have crossed an intervening mast or statue
       // since the last depth correction. A source in front of this
       // water fragment cannot illuminate its outward-facing ray.
       float nearZ=min(depthAt(a),depthAt(b));
       if(offset.z+nearZ<(range+.27)*max(.02,-ray.z))continue;
       vec4 sampleLight=(textureLod(source,a,0.)+textureLod(source,b,0.))*.5;
       // Reject the river itself and mixed water-edge samples.
       if(sampleLight.a>1.18)continue;
       vec3 lit=clamp(sampleLight.rgb,0.,2.);
       float energy=dot(lit,vec3(.213,.715,.072));
       float visible=smoothstep(.017+.127*nyDay,.089+.18*nyDay,energy);
       visible*=1.-smoothstep(.447,.499,edge);
       float weight=i==0?.318:i<=2?.205:.136;
       streak+=max(vec3(0.),mix(vec3(energy),lit,1.31))*(weight*visible);
     }
     float crest=.816+1.06*abs(wave)+.68*wave*wave+.235*roll;
     float fade=1.-smoothstep(264.,650.,h);
     vec3 trail=streak*vec3(1.61,1.483,1.397)*dim*crest*fade;
     return base+trail/(1.+.588*trail);
   }
 `
 // The aperture field is separate from electrical fixtures after dark.
 // Recover the direction and receiver elevation with the validity mask
 // so linear sampling across a dark texel cannot tilt the light away.
 const displaySpill=`
   if(nyWindowGrid.w>0.&&nyDay*nyDisplay*streetBounce*daylightMix>0.&&nyRoom<.999&&nyAltitude<.78&&z<67.&&wet<1.028){
     vec3 windowPos=mat3(cameraModel)*p+cameraModel[3].xyz;
     vec2 uv=(windowPos.xz-nyWindowGrid.xy)*nyWindowGrid.w;
     vec2 edge=abs(uv-.5);
     if(max(edge.x,edge.y)<.49){
       vec4 spill=textureLod(nyWindows,uv*vec2(1.,.5),0.);
       if(dot(spill.rgb,spill.rgb)>.00024){
         vec4 moment=textureLod(nyWindows,uv*vec2(1.,.5)+vec2(0.,.5),0.);
         float unit=1./max(.05,moment.a);
         vec3 incidence=moment.rgb*(2.*unit)-1.;
         vec3 worldN=mat3(cameraModel)*n;
         float above=windowPos.y-nyWindowGrid.z-.25*(spill.a*(255.*unit)-128.);
         float falloff=smoothstep(-1.31,-.22,above)*(1.-smoothstep(2.05,7.34,above));
         float reach=(1.-smoothstep(37.,66.,z))*daylightMix;
         float power=nyDay*nyDisplay*streetBounce*falloff*reach*(1.-.89*nyCloud)*(1.-nyRoom)*(1.-smoothstep(.2,.78,nyAltitude));
         float incident=.218+.782*max(.0,dot(incidence,worldN));
         float Y=dot(c,vec3(.21,.72,.07));
         vec3 rawLight=.623*spill.rgb*spill.rgb;
         vec3 albedo=sqrt(clamp(c,vec3(0.),vec3(.51)));
         vec3 response=albedo*(.45+.52*smoothstep(.002,.029,Y))*(1.-smoothstep(.11,.51,Y));
         vec3 ray=normalize(windowPos-cameraModel[3].xyz);
         float highlight=clamp(dot(reflect(ray,worldN),incidence),.0,1.);
         float sheen=highlight*highlight*highlight*highlight;
         float gloss=sheen*smoothstep(.54,.92,worldN.y)*smoothstep(.002,.032,Y);
         c+=power*rawLight*(incident*response+.22*gloss);
       }
     }
   }
 `
 // The street light volume shifts in 24 m increments. Taper the
 // high-resolution cast relative to the viewer before the edge of that
 // volume enters the frame. Use one function for the direct-light and
 // distant roof passes to keep their transition bands aligned.
 const fadeStreet=`
   float nyStreetRange(mat4 light,vec2 uv,vec3 eye,float radius){
     vec2 relative=abs(uv-(light*vec4(eye,1.)).xy);
     vec2 edge=abs(uv-.5);
     float near=smoothstep(.00415,.00605,length(vec3(light[0].x,light[1].x,light[2].x)));
     float zone=smoothstep(.334,.431,max(relative.x,relative.y));
     float margin=smoothstep(.454,.498,max(edge.x,edge.y));
     return max(zone,margin)*near*smoothstep(3.,12.,radius);
   }
 `
 function installLens(shader,state,lampOrigin){
   if(shader.defines.NY_DYNAMIC_SKY)return
   const film=shader.fragmentShader
   // Install at the existing solar and horizon boundaries, before the
   // temporal resolver takes its own copy of the linear-light shader.
   let source=film
   function section(before,after,body){
     const start=source.indexOf(before),end=source.indexOf(after,start)
     if(start<0||end<0)return
     source=source.slice(0,start)+body+'\n'+source.slice(end)
   }
   section('vec3 air=vec3(.74,.893,1.12);','#ifdef ACTOR_SUN',`
     vec3 air=nyHorizon;
     if(horizon>.0){
       vec3 ray=mat3(cameraModel)*normalize(p);
       air=nyAir(ray,max(0.,dot(ray,nySolar)));
     }
   `)
   section('vec2 offset=(point.xz-sun.xz/sun.y*point.y-roofGrid.xy)','// Light scattered',`
     float shadow=nyShadow(point);
   `)
   section('for(int i=0;i<5;i++){\n       vec3 q=here+travel','float heightFade=',`
     if(nyBaked>.001){
       const vec2 slope=vec2(-.395,.84)/1.18;
       for(int i=0;i<5;i++){
         vec3 q=here+travel*((float(i)+.22+.56*rng)*.2);
         vec2 uv=(q.xz-slope*q.y-roofGrid.xy)*roofGrid.zw;
         float h=textureLod(sunCast,uv,0.).r;
         lit+=.2*smoothstep(-3.,3.4,q.y-600.*h*h);
       }
     }
     if(nyBaked<.999){
       // Avoid injecting shafts from the old afternoon sun into a new
       // direction. A single soft estimate suffices for the volume.
       vec3 mid=here+travel*.44;
       vec2 uv=(mid.xz+nySunDir.xz*44.-roofGrid.xy)*roofGrid.zw;
       float h=textureLod(roofMap,uv,1.7).r;
       lit=mix(.26+.56*smoothstep(-5.,18.,mid.y+nySunDir.y*44.-600.*h*h),lit,nyBaked);
     }
   `)
   source=source
     .replace('const vec3 worldSun=','vec3 worldSun=')
     .replaceAll('vec3(-.395,1.18,.84)','nySunDir')
     .replace('vec3 daylight(vec3 rgb',longSun+'vec3 daylight(vec3 rgb')
     .replace('if(direct*day==0.','if(direct*day*nyDirect<.012')
     .replace('vec3(.451,.597,.757)*fog','nyFog*fog')
     .replace('vec3 waterMirror(',harborMirror+'vec3 waterMirror(')
     .replace('if(wet>2.)c=waterMirror(c,p,wet);',
        'if(wet>14.5&&nyNight>.17)c=nyHarbor(c,p,wet);\n  else if(wet>2.)c=waterMirror(c,p,wet);')
     .replace('vec3 col=mix(bottom,clamp(bank.rgb','vec3 col=mix(bottom*nySkyLight,clamp(bank.rgb')
     .replace('outside*day*direct','outside*day*direct*nyDirect')
     .replace('vec3(.704,.66,.55)*strength','vec3(.788,.746,.642)*strength')
     .replace('float localControl=day*radiance','float localControl=day*radiance*nyDirect*(.49+.51*nyBaked)')
     .replace('if(day>.05&&luminance>.035)','if(day*nyDirect>.05&&luminance>.035)')
     .replace('contact*nearMix*weight','contact*nearMix*nyDirect*weight')
     .replace('float atmosphere=airLight*day*','float atmosphere=airLight*day*nyDirect*')
     .replace('float aerialLight=day*airLight*','float aerialLight=day*airLight*(1.-.67*nyAltitude)*')
     .replace('c+=glow*(.0048-',`
       // Above the rooftops the eye adapts to much more open sky. Hold
       // cockpit exposure and leave the far horizon at the dome luminance.
       float nyOpen=smoothstep(6.,39.,z)*(1.-smoothstep(890.,3870.,z));
       c*=1.-nyAltitude*nyDay*nyOpen*(.329-.119*nyCloud);
       c+=glow*(.0048-`)
     .replace('vec3(.446,.609,.838),vec3(.965,.844,.676)','nyFog*1.28,mix(vec3(.837,.749,.634),vec3(1.,.46,.216),nyDusk)')
     .replace('vec3(.44,.642,.90),vec3(.993,.847,.717),offset*mu','nyFog*1.49,nyHorizon+nyCorona,(.43+.57*nyDirect)*offset*mu')
     .replace('(.067+.099*front)*aerial','(.047+.061*front)*aerial')
   Object.assign(shader.uniforms,state.uniforms)
   if(state.lampField){
     source='uniform sampler2D nyLampField; uniform vec2 nyLampOrigin;\n'+source
       .replace('vec3 raw=c;',streetSpill+'vec3 raw=c;')
     shader.uniforms.nyLampField=state.lampField
     shader.uniforms.nyLampOrigin=lampOrigin||{value:[-40000,-40000]}
   }
   if(state.displays&&source.includes('uniform float streetBounce;')){
     Object.assign(shader.uniforms,state.displays.uniforms)
     source='uniform sampler2D nyWindows; uniform vec4 nyWindowGrid; uniform float nyDisplay;\n'+source
       .replace('vec3 raw=c;',displaySpill+'vec3 raw=c;')
   }
   if(state.disc&&shader.defines.LONG_SHADOWS){
     shader.uniforms.nyRange=state.disc.radius
     source='uniform float nyRange;\n'+fadeStreet+source.replace('float outside=smoothstep(.485,.585,max(zone.x,zone.y));',`
       float outside=smoothstep(.485,.585,max(zone.x,zone.y));
       outside=max(outside,nyStreetRange(liveShadow,(liveShadow*vec4(pp,1.)).xy,cameraModel[3].xyz,nyRange));`)
   }
   shader.defines.NY_DYNAMIC_SKY=1
   shader.fragmentShader=airShader+source
 }

 // Diffuse spill from illuminated billboards and storefronts in daylight.
 // Their visible surfaces, measured sign dimensions and shop aperture
 // centres already live in the district frames. Store one irradiance and
 // first directional moment per street cell. Recentring steps by a whole
 // number of cells, so overlapping addresses see identical light.
 function displayField(k){
   const {T}=k,side=88,pitch=1.75,span=side*pitch,half=span*.5
   const sheets=new WeakMap(),active=new Set(),pending=[]
   const color=new T.Color(),point=new T.Vector3()
   const sums=new Float32Array(side*side*8)
   const raw=new Uint8Array(sums.length)
   const tex=new T.DataTexture(raw,side,side*2,T.RGBAFormat,T.UnsignedByteType)
   tex.name='Billboard daylight spill'
   tex.minFilter=tex.magFilter=T.LinearFilter;tex.needsUpdate=true
   const grid=new T.Vector4(0,0,0,0),intensity={value:1}
   const stats={sources:0,built:0,checks:0,peak:0,ms:0,pending:false}
   let dirty=true,savedX=Infinity,savedZ=Infinity
   let originX=0,originZ=0,y0=0,cursor=0,head=0,last=-Infinity
   function track(parent){
     // The districts can be retired above the shop's immediate group.
     // A weak owner avoids retaining a detached subtree in the active set.
     const ref=typeof WeakRef==='function'?new WeakRef(parent):{deref:()=>parent}
     const page={ref,sites:[],visible:false,x0:Infinity,x1:-Infinity,z0:Infinity,z1:-Infinity,reach:9}
     sheets.set(parent,page)
     parent.addEventListener('added',()=>{active.add(page);dirty=true})
     parent.addEventListener('removed',()=>{active.delete(page);dirty=true})
     if(parent.parent||parent===k.scene)active.add(page)
     return page
   }
   function register(x,y,z,w,h,hex,power,board=false){
     const parent=k.parent
     if(!parent||!k.frame||!Number.isFinite(x+y+z+w+h+power)||power<.011||w<.61||w*h<1.21)return
     const frame=k.frame(),e=frame.elements
     point.set(x,y,z).applyMatrix4(frame)
     if(point.y-h*.5>24&&point.y-h*.5-(k.height?.(point.x,point.z)||0)>24)return
     const page=sheets.get(parent)||track(parent)
     color.set(hex)
     const Y=color.r*.24+color.g*.65+color.b*.11
     const base=board?.23:.06
     const r=color.r*(1.-base)+base*Y,g=color.g*(1.-base)+base*Y,b=color.b*(1.-base)+base*Y
     const pieces=Math.min(10,Math.ceil(w/(board?8:4.5)))
     const width=w/pieces,tall=Math.min(h,21.)
     for(let i=0;i<pieces;i++){
       const u=width*(i+.5-pieces*.5)
       const p={x:point.x+u*e[0],y:point.y+(tall-h)*.5,z:point.z+u*e[2],
         nx:e[8],nz:e[10],r,g,b,power,area:width*tall,board}
       page.sites.push(p)
       page.x0=Math.min(page.x0,p.x);page.x1=Math.max(page.x1,p.x)
       page.z0=Math.min(page.z0,p.z);page.z1=Math.max(page.z1,p.z)
       if(board)page.reach=46
     }
     dirty=true
   }
   function shown(o){
     while(o!==k.scene){
       if(!o?.visible)return false
       o=o.parent
     }
     return true
   }
   function start(x,y,z){
     savedX=Math.round(x/(pitch*8))*pitch*8
     savedZ=Math.round(z/(pitch*8))*pitch*8
     originX=savedX-half;originZ=savedZ-half
     y0=Math.round((k.height?.(x,z)??y)/8)*8
     cursor=0;head=0;pending.length=0
     for(const page of active)if(page.visible){
       const owner=page.ref.deref()
       if(!owner)continue
       owner.updateWorldMatrix(true,false)
       const matrix=owner.matrixWorld,e=matrix.elements
       // Whole distant district groups can be skipped before visiting
       // individual shop windows. Use a conservative rotated footprint.
       if(!e[4]&&!e[6]){
         const hx=(page.x1-page.x0)*.5,hz=(page.z1-page.z0)*.5,limit=half+page.reach
         point.set(page.x0+hx,0,page.z0+hz).applyMatrix4(matrix)
         if(Math.abs(point.x-savedX)>limit+Math.abs(e[0])*hx+Math.abs(e[8])*hz||
            Math.abs(point.z-savedZ)>limit+Math.abs(e[2])*hx+Math.abs(e[10])*hz)continue
       }
       for(const s of page.sites){
         point.copy(s).applyMatrix4(matrix)
         const rx=point.x-originX,rz=point.z-originZ
         if(Math.max(Math.abs(rx-half),Math.abs(rz-half))>half+(s.board?46:9))continue
         const floor=k.height?.(point.x,point.z)||0
         const h=point.y-floor-.81
         if(h<-.88||h>(s.board?34:6))continue
         const r=s.board?Math.min(46,13+1.05*h+1.85*Math.sqrt(s.area)):8.6
         pending.push({s,rx,rz,floor,h,r,nx:e[0]*s.nx+e[8]*s.nz,nz:e[2]*s.nx+e[10]*s.nz})
       }
     }
     stats.sources=pending.length
     stats.pending=pending.length>0
     if(!stats.pending)grid.w=0
     else sums.fill(0)
     dirty=false
   }
   function spread(light){
     const {s,rx,rz,floor,h,r,nx,nz}=light
     const x0=Math.max(0,Math.floor((rx-r)/pitch)),x1=Math.min(side-1,Math.floor((rx+r)/pitch))
     const z0=Math.max(0,Math.floor((rz-r)/pitch)),z1=Math.min(side-1,Math.floor((rz+r)/pitch))
     const p=s.area*s.power,R=1/(r*r),halo=s.area*.32
     const v=s.r*.24+s.g*.65+s.b*.11
     for(let j=z0;j<=z1;j++){
       const dz=rz-(j+.5)*pitch
       for(let i=x0;i<=x1;i++){
         const dx=rx-(i+.5)*pitch,forward=-dx*nx-dz*nz
         const r2=dx*dx+dz*dz+h*h
         if(forward<=0||r2*R>=1)continue
         const inv=1/Math.sqrt(.4+r2)
         const fade=1-r2*R
         // Projected solid angle of the rectangular patch. Limit it
         // in the near field where a point approximation would diverge.
         const f=p*forward*inv*fade*fade/(r2+halo)
         const a=8*(j*side+i),q=f*v,b=q*inv
         sums[a]+=s.r*f;sums[a+1]+=s.g*f;sums[a+2]+=s.b*f
         sums[a+3]+=q*(floor-y0)
         sums[a+4]+=b*dx;sums[a+5]+=b*h;sums[a+6]+=b*dz
         sums[a+7]+=q
       }
     }
     return (x1-x0+1)*(z1-z0+1)
   }
   // Stage the conversion to RGBA8 in small strips. Until the last
   // strip, the renderer retains the previous grid and matching texture.
   function publish(){
     const n=side*side*4,end=Math.min(n,head+4096)
     if(!head)raw.fill(0)
     for(let i=head,j=head*2;i<end;i+=4,j+=8){
       const w=sums[j+7]
       if(w<.0002)continue
       const scale=1/w,b=i+n
       for(let c=0;c<3;c++){
         raw[i+c]=Math.min(255,Math.round(323*Math.sqrt(sums[j+c])))
         raw[b+c]=Math.round(127.5+127.5*scale*sums[j+4+c])
       }
       raw[i+3]=Math.max(0,Math.min(255,Math.round(128+4*scale*sums[j+3])))
       raw[b+3]=255
     }
     head=end
     if(head<n)return
     pending.length=0;stats.pending=false;tex.needsUpdate=true;stats.built++
     grid.set(originX,originZ,y0,1/span)
   }
   function update(time,day,altitude=0){
     if(!k.eye||day<.008||altitude>.78)return
     const {x,y,z}=k.eye
     const drift=Math.max(Math.abs(savedX-x),Math.abs(savedZ-z))
     if(!stats.pending&&time>=last&&time-last<.171&&drift<18)return
     const t=performance.now()
     if(!stats.pending||drift>32){
       if(drift>58)grid.w=0
       last=time
       for(const page of active){
         const owner=page.ref.deref()
         if(!owner){active.delete(page);dirty=true;continue}
         const v=shown(owner)
         if(page.visible!==v){page.visible=v;dirty=true}
       }
       if(dirty||drift>18)start(x,y,z)
     }
     if(stats.pending){
       // Bound cold-start work as well as warm recentering. On a dense
       // intersection, spread and pack over several simulation frames.
       let cells=0
       while(stats.pending&&cells<33500&&performance.now()-t<.64){
         if(cursor<pending.length)cells+=spread(pending[cursor++])
         else{publish();cells+=3072}
       }
     }
     stats.checks++;stats.ms=performance.now()-t
     stats.peak=Math.max(stats.peak,stats.ms)
   }
   return {register,update,stats,intensity,uniforms:{nyWindows:{value:tex},nyWindowGrid:{value:grid},nyDisplay:intensity}}
 }

 // Contact-hardening sunlight. Preserve the ordinary pixel filter for
 // close and fully covered casters. A remote wall subtends a broader
 // solar penumbra on the street. The projected radius per unit depth
 // uses the directional camera's actual range and texel size.
 function solarDisc(k){
   const {T,sun,renderer}=k
   const chunks=T.ShaderChunk,shader=chunks?.shadowmap_pars_fragment
   const shadow=sun?.shadow
   if(k.eco||!shadow?.camera?.isOrthographicCamera||!renderer?.capabilities?.isWebGL2||
      renderer.shadowMap?.type!==T.PCFSoftShadowMap||shadow.mapSize.x<3072||!shader)return
   if(!shader.includes('nyDiscShadow')){
     const begin='float getShadow(',end='return shadow;'
     const index=shader.indexOf(begin),limit=shader.indexOf(end,index)
     if(index<0||limit<0||!shader.slice(index,limit).includes('SHADOWMAP_TYPE_PCF_SOFT'))return
     chunks.shadowmap_pars_fragment=shader.slice(0,index)+`
       #if defined( SHADOWMAP_TYPE_PCF_SOFT )
       #if NUM_DIR_LIGHT_SHADOWS > 0
         uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
         ${fadeStreet}
       #endif
       float nyBlock(sampler2D sm, vec2 uv,float z){
         return z-unpackRGBAToDepth(textureLod(sm,uv,0.));
       }
       float nyDiscShadow(sampler2D sm,vec2 size,vec3 p,float scale,float direct){
         vec2 center=p.xy*size;
         vec2 outSide=abs(center-size*.5)-size*.5;
         if(max(outSide.x,outSide.y)> -12.||p.z>1.)return direct;
         vec2 pixel=1./size;
         float a=nyBlock(sm,p.xy,p.z),high=a,low=a;
         vec2 spoke=vec2(.969,.247);
         for(int i=0;i<6;i++){
           float diff=nyBlock(sm,p.xy+spoke*pixel*7.55,p.z);
           high=max(high,diff);
           low=min(low,diff);
           spoke=mat2(.5,.866025,-.866025,.5)*spoke;
         }
         float radius=min(high*scale,9.15);
         if(radius<=1.55||low>.14*high&&direct<.005)return direct;
         float shade=0.;
         vec2 axis=vec2(1.,0.);
         // Deterministic quadrature over the solar disc. Compare four
         // depths before filtering. Averaging the packed RGBA values
         // itself would instead invent occluders between tree branches.
         // Two concentric rings with zero first moment. Stagger the
         // outer ring to avoid aligning the major axes with texel rows.
         for(int i=0;i<12;i++){
           if(i==4)axis=vec2(.973666,.227978);
           vec2 c=center-.5+axis*((i<4?.39:.83)*radius);
           ivec2 q=ivec2(c);
           vec2 f=fract(c);
           vec4 b=p.z-vec4(unpackRGBAToDepth(texelFetch(sm,q,0)),
              unpackRGBAToDepth(texelFetch(sm,q+ivec2(1,0),0)),
              unpackRGBAToDepth(texelFetch(sm,q+ivec2(0,1),0)),
              unpackRGBAToDepth(texelFetch(sm,q+ivec2(1,1),0)));
           vec4 hit=smoothstep(.022*high,.126*high,b);
           shade+=mix(mix(hit.x,hit.y,f.x),mix(hit.z,hit.w,f.x),f.y);
           axis=i<4?vec2(-axis.y,axis.x):mat2(.7071068,.7071068,-.7071068,.7071068)*axis;
         }
         float hard=(1.-direct)*smoothstep(.00005,.00031,a)*(1.-smoothstep(.0013,.008,a));
         return mix(direct,1.-max(hard,shade*(1./12.)),smoothstep(1.55,3.42,radius));
       }
       #endif
     `+shader.slice(index,limit)+`
       #if defined( SHADOWMAP_TYPE_PCF_SOFT )
         if(shadowRadius>3.){
           shadow=nyDiscShadow(shadowMap,shadowMapSize,shadowCoord.xyz,shadowRadius,shadow);
           #if NUM_DIR_LIGHT_SHADOWS > 0
             float outside=nyStreetRange(directionalShadowMatrix[0],shadowCoord.xy,cameraPosition,shadowRadius);
             shadow=mix(shadow,1.,outside);
           #endif
         }
       #endif
     `+shader.slice(limit)
   }
   const update=(sunlight,cloud,altitude)=>{
     const c=shadow.camera
     // The stock soft-PCF type does not consume shadow.radius. Carry
     // the disc radius here, in shadow texels per unit of light depth.
     const fade=smooth(sunlight,.064,.196)*(1-smooth(altitude,.24,.45))
     const span=(c.far-c.near)*shadow.mapSize.x/(c.right-c.left)
     const ready=k.roofField===undefined||k.roofField?.solar
     shadow.radius=ready?Math.max(1,.00467*(1.+.48*cloud)*span*fade):1
   }
   return {update,radius:{get value(){return shadow.radius}}}
 }

 window.CityDaylight=async function(k,sky,data,environment,bake=false){
   const {T,scene}=k,dir=sky.material.uniforms.sun.value.clone().normalize()
   const query=new URLSearchParams(location.search)
   const cache=environment&&!bake&&cached(T).catch(()=>null)
   const clouds=data&&!bake&&cloudField().catch(()=>null)
   const street=data&&!bake&&!query.has('bake')&&!query.has('noLampField')&&streetField(T).catch(()=>null)
   // The diagnostic simple-sky path uses a neutral sample so the clock
   // and the illumination still work when the sky file is unavailable.
   const {w,h,rgba,u0,v0}=data?await load(data):{
     w:1,h:1,rgba:new Uint8Array([16,31,59,127]),u0:.59,v0:.47
   }
   if(!bake)fillWeather(rgba,w,h,await clouds)
   const image=new T.DataTexture(rgba,w,h)
   image.name='Manhattan · cloud and sky radiance'
   image.generateMipmaps=true;image.minFilter=T.LinearMipmapLinearFilter
   image.magFilter=T.LinearFilter;image.wrapS=T.RepeatWrapping;image.needsUpdate=true
   const shift=u0-Math.atan2(dir.z,dir.x)/(2*PI),elev=Math.acos(dir.y)/(PI/2)
   const previous=sky.material
   const state=k.daylight=atmosphere(k,dir,bake||query.has('bake'))
   if(!bake&&!query.has('bake')&&!k.eco&&!query.has('noDisplayLight')&&!query.has('noStreetBounce')&&
      !query.has('stockLens')&&!query.has('classicLight')&&!query.has('priorDaylight')&&k.renderer?.capabilities?.isWebGL2&&
      (!k.renderer.getContext||k.renderer.getContext().getExtension('EXT_color_buffer_float'))){
     state.displays=displayField(k)
   }
   if(!bake&&!query.has('bake')&&!query.has('hardSun'))state.disc=solarDisc(k)
   const warp={value:new T.Vector3(shift,elev,v0)}
   sky.material=new T.ShaderMaterial({
     name:'Manhattan · sky dome',side:T.BackSide,depthWrite:false,
     uniforms:{...state.uniforms,field:{value:image},sun:state.uniforms.nySunDir,warp},
     vertexShader:previous.vertexShader,
     fragmentShader:`
       varying vec3 p;
       uniform sampler2D field;
       uniform vec3 warp;
       ${hemisphere}
       ${diskShader}
       void main(){
         vec3 ray=normalize(p);
         vec2 d=nySkyUV(ray,warp);
         vec2 dx=dFdx(d),dy=dFdy(d);
         dx.x-=floor(dx.x+.5);dy.x-=floor(dy.x+.5);
         vec4 raw=textureGrad(field,d,dx,dy);
         float trans;
         vec3 light=nyAtmosphere(raw,ray,trans);
         gl_FragColor=vec4(light+nyLuminaries(ray,trans),1.);
         #include <tonemapping_fragment>
         #include <colorspace_fragment>
       }`
   })
   previous.dispose()
   const lamps=await street
   if(lamps)streetGlints(k,state,lamps)
   if(!k.eco){
     k.reflectedSky={value:query.has('flatGlass')?0:.954}
     k.skyProbe=s=>{
       if(s.uniforms.nySkyMap)return
       Object.assign(s.uniforms,state.uniforms,{nySkyMap:{value:image},nySkyWarp:warp,nySkyGain:k.reflectedSky})
       s.fragmentShader=`
         #define NY_SKY_AVAILABLE
         uniform sampler2D nySkyMap;
         uniform float nySkyGain;
         uniform vec3 nySkyWarp;
         ${hemisphere}
         vec3 nySky(vec3 r,vec3 approx,float rough){
           vec3 base=approx*nySkyLight;
           if(r.y<-.09||nySkyGain<=0.)return base;
           r=normalize(r);
           vec4 field=textureLod(nySkyMap,nySkyUV(r,nySkyWarp),rough);
           float trans;
           vec3 c=nyAtmosphere(field,r,trans);
           return mix(base,min(c,vec3(2.23,2.315,2.46)),nySkyGain*smoothstep(-.09,.017,r.y));
         }
       `+s.fragmentShader
     }
   }
   if(!environment||!data){state.update(0,0);return}
  // A second, compact linear map supplies the glossy PBR reflections. Remove
  // the concentrated disc because the scene has a separate directional light.
  const W=256,H=128,N=new Uint16Array(W*H*4),half=T.DataUtils.toHalfFloat
  const values=Float32Array.from({length:256},(_,i)=>Math.min(1.65,(2**(i/42.5)-1)*.25))
  for(let y=0;y<H;y++){
    const v=2-(y+.5)*2/H,lat=v<elev?v*v0/elev:v0+(v-elev)*(1-v0)/(1-elev)
    const sy=Math.max(0,Math.min(h-1,Math.floor(lat*h)))
    const air=Math.min(1,Math.max(0,(1.032-v)*7))
    for(let x=0;x<W;x++){
      const sx=Math.floor(((((x+.5)/W-.5+shift)%1)+1)%1*w),j=(sx+sy*w)*4,idx=(x+y*W)*4
      for(let c=0;c<3;c++){
        const ground=(.076-c*.009)*(.8+.2*Math.cos((x+y*.07)*.56))
        N[idx+c]=half(ground*(1-air)+air*(.027+values[rgba[j+c]]*.32))
      }
      N[idx+3]=half(1)
    }
  }
  const pre=await cache,signature=digest(N)
  // Invalid or missing bake falls through to the original runtime filter.
  const ready=pre&&pre.signature===signature
  const illumination=ready?new T.DataTexture(pre.raw,pre.w,pre.h,T.RGBAFormat,T.HalfFloatType):
    new T.DataTexture(N,W,H,T.RGBAFormat,T.HalfFloatType)
  if(ready){
    illumination.mapping=T.CubeUVReflectionMapping
    illumination.minFilter=illumination.magFilter=T.LinearFilter
  }else illumination.mapping=T.EquirectangularReflectionMapping
  illumination.name='Sky and ambient bounce';illumination.needsUpdate=true
  scene.environment=illumination
  for(let o of scene.children)if(o.isHemisphereLight)o.intensity=1.09
  if(ready)state.tintProbe=tintProbe(T,illumination)
  state.update(0,0)
  return signature
 }
})()
