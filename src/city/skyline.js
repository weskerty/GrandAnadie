// The silhouette beyond the player's streamed neighbourhood. Hide each
// building as soon as its polygon elevations are ready in the near layer.
;(()=>{
const {unit,theta,radians}=CityGeo
// The flight layer stores only pairs of corner vertices. Derivative normals
// give each face a sharp edge without duplicating vertices at every corner.
function citySurface(T,pads,tints,k){
 const mat=new T.MeshLambertMaterial({flatShading:true})
 mat.name='Manhattan • aerial façades'
 const fieldData=k.roofField
 const coatingDetail=k.eco?null:window.CityRoofDetail?.(k)
 const enabled=!!fieldData
 // A grazing roof can cover a single MSAA sample with its pixel centre
 // outside the roof. Extrapolating log depth there can put a kilometre-
 // distant triangle in front of a pedestrian. Reuse the terrain's
 // centroid qualifier for depth alone, leaving façade UVs and normals
 // at the pixel centre for stable derivatives.
 mat.defines={...mat.defines,TERRAIN_DEPTH:1}
 if(enabled)mat.defines.AERIAL_CONTEXT=1
 mat.customProgramCacheKey=()=> 'Manhattan Aerial 6 '+enabled
 k.aerial={value:enabled&&!new URLSearchParams(location.search).has('simpleTowers')?1:0}
 // Match the metric mottling and sheet seams in CityRoofs. The small
 // single-channel field is mipmapped, even on the angled horizon.
 const bytes=new Uint8Array(256*256)
 for(let i=0;i<bytes.length;i++){
   let v=Math.imul(i^i>>>16,0x7feb352d)
   v=Math.imul(v^v>>>15,0x846ca68b)
   bytes[i]=(v^v>>>16)>>>24
 }
 const field=new T.DataTexture(bytes,256,256,T.RedFormat)
 field.wrapS=field.wrapT=T.RepeatWrapping
 field.minFilter=T.LinearMipmapLinearFilter;field.magFilter=T.LinearFilter
 field.generateMipmaps=true;field.needsUpdate=true
 mat.addEventListener('dispose',()=>{field.dispose();pads.dispose();tints.dispose()})
 mat.onBeforeCompile=s=>{
   if(enabled){
     s.uniforms.capCity={value:fieldData.tex}
     s.uniforms.capGrid={value:fieldData.grid}
     s.uniforms.capStrength=k.aerial
   }
   s.uniforms.capPads={value:pads}
   s.uniforms.capField={value:field}
   s.uniforms.cityTones={value:window.CityPalette.map(c=>new T.Color(c))}
   s.uniforms.capTints={value:tints}
   const varying=`
     varying vec4 aerialSite;
     varying vec4 aerialStyle;
     varying vec3 aerialColor;
     varying vec4 aerialPad;
     flat varying float capTop,capLens;
   `
   s.vertexShader=varying+`
     attribute vec4 boroughStyle;
     attribute vec2 boroughGrade;
     uniform vec3 cityTones[32];
   `+s.vertexShader
     // Derivative-lit walls carry no vertex normal. Three still needs a
     // finite direction for shadow map bias, even when bias equals zero.
     .replace('#include <beginnormal_vertex>','vec3 objectNormal=vec3(0.,1.,0.);')
     .replace('#include <begin_vertex>',`#include <begin_vertex>
     // Upper bits carry a 17-bit roof record address. Decode in the
     // vertex stage before any interpolation over the wall triangles.
     ivec4 tag=ivec4(boroughStyle);
     ivec2 grade=ivec2(boroughGrade);
     int pad=((grade.x>>8)&255) | ((tag.x>>4)<<8) | ((tag.y>>5)<<12) | (((grade.y>>14)&3)<<15);
     aerialStyle=vec4(tag.x&15,tag.y&31,tag.z,tag.w);
     int paintId=tag.y&31;
     aerialColor=cityTones[(tag.x&15)==7&&paintId<11?28+(paintId&3):paintId];
     aerialPad=vec4(float(pad&511),float(pad>>9),modelMatrix[3].xz);
     // Keep the projected bay phase local to the chunk. Multiplying small
     // normal differences by city-wide distances makes windows shimmer.
     aerialSite=vec4(position.xz*.03125,float(grade.y&16383)*.1-4.,float(grade.x&255)/255.);
     // Both triangles on a wall end at the top corner. The flat
     // interpolant gives the measured head of *this* setback without
     // another texture lookup or a new per-vertex buffer.
     capTop=aerialSite.z;
     // Keep full height and orientation context in the telescope. The
     // pixel bounds on the bays themselves come from screen derivatives.
     capLens=clamp(1.53/projectionMatrix[1][1],.128,1.);
   `)
   s.fragmentShader=varying+(window.CityCoating||'')+`
     uniform sampler2D capTints;
     uniform sampler2D capField;
     uniform sampler2D capPads;
     float aerialHash(vec2 a){
       vec3 p=fract(vec3(a.xyx)*vec3(.1031,.1030,.0973));
       p+=dot(p,p.yzx+33.33);
       return fract((p.x+p.y)*p.z);
     }
     float aerialBand(float x,float w,float pixel){
       return clamp((w-abs(x))/pixel+.5,0.,1.);
     }
     // Integrate a complete period at fractional-pixel scale. A narrow
     // mullion remains a fraction of its panel, even when the face turns
     // away and several adjacent bays share a pixel.
     vec2 capGridCover(vec2 uv,vec2 width,vec2 pixel){
       vec2 q=uv-.5+width*.5;
       vec2 a=q-.5*pixel,b=q+.5*pixel;
       return clamp(((floor(b)-floor(a))*width+min(fract(b),width)-min(fract(a),width))/pixel,0.,1.);
     }
     #ifdef AERIAL_CONTEXT
     uniform sampler2D capCity;
     uniform vec4 capGrid;
     uniform float capStrength;
     // The height field is stored as sqrt(metres / 600). Project the
     // neighbourhood onto the plane of each tower, rather than the screen.
     float capRead(vec2 p,float mip){
       float q=textureLod(capCity,p,mip).r;
       return 600.*q*q;
     }
     // Estimate the portion of a wall's hemisphere that sees local roofs.
     // Reconstruct a broad lobe in front and two lateral lobes. This
     // term fades out where the finer street/canyon post pass takes over.
     float capAccess(vec3 site,vec3 N){
       vec2 o=(site.xz-capGrid.xy+N.xz*2.3)*capGrid.zw;
       float body=0.;
       vec2 side=vec2(N.z,-N.x);
       for(int i=-1;i<=1;i++){
         vec2 d=capGrid.zw*(i==0?N.xz:(N.xz*.50+side*(float(i)*.866025)));
         float h0=capRead(o+d*10.,.13)-site.y;
         float h1=capRead(o+d*33.,.58)-site.y;
         float h2=capRead(o+d*89.,1.49)-site.y;
         float h3=capRead(o+d*174.,2.05)-site.y;
         float slope=max(max(h0*.10,h1*.03030),max(h2*.01123,h3*.00575));
         body+=smoothstep(-.12,1.85,slope)*(i==0?.46:.27);
       }
       return body;
     }
     vec3 capMirror(vec3 site,vec3 N,vec3 V,float slab,float noise,float sharp){
       vec3 R=reflect(-V,N);
       float rough=(noise-.5)*.013*sharp;
       R.y+=rough+.0022*(slab-.5);
       R.xz+=vec2(N.z,-N.x)*(.52*rough);
       float rise=R.y/max(.022,length(R.xz));
       vec2 origin=(site.xz-capGrid.xy+N.xz*2.)*capGrid.zw;
       vec2 delta=R.xz/max(.022,length(R.xz))*capGrid.zw;
       float h=site.y+1.4;
       float hit=0.,bounce=0.,wall=0.,s=9.;
       // A little more angular detail for very nearby towers. Smooth the
       // penumbra in height and distance so moving along a block is stable.
       for(int i=0;i<10;i++){
          float mip=max(.0,.33*float(i)-1.44);
          float b=capRead(origin+s*delta,mip);
          float z=h+s*rise;
          float coverage=smoothstep(-2.-s*.012,3.+s*.016,b-z);
          float weight=(1.-hit)*coverage;
          float band=clamp(z/max(2.1,b),.0,1.);
          float bounceLight=.032+.052*band+.19*smoothstep(.18,.96,band);
          bounce+=weight*bounceLight;
          wall+=max(0.,weight*step(.006,b))*smoothstep(-1.1,9.,z);
          hit+=weight;
          s=s*1.52+1.2;
       }
       float down=smoothstep(-.33,.16,R.y);
       float cloud=textureLod(capField,vec2(atan(R.z,R.x)*.012,R.y*.029),1.3).r-.5;
       vec3 sky=mix(vec3(1.025,1.246,1.45),vec3(.193,.433,.82),smoothstep(.0,.62,R.y));
       sky+=vec3(.38,.325,.285)*cloud;
       #ifdef NY_SKY_AVAILABLE
         if(hit<.995)sky=nySky(R,sky,3.93-1.6*sharp);
       #endif
       vec3 road=vec3(.112,.117,.123);
       vec3 occupied=vec3(.74,.88,1.)*bounce+vec3(.085,.061,.039)*wall;
       return max(vec3(.009),occupied+(1.-hit)*mix(road,sky,down));
     }
     #endif
     float capBox(vec2 q,vec2 size,float aa){
       vec2 d=abs(q)-size;
       return clamp(.5-max(d.x,d.y)/aa,0.,1.);
     }
     // Projection of a horizontal rectangle swept along a view or
     // sunlight vector. The diagonal axis clips its two exposed corners.
     float capExtrude(vec2 q,vec2 size,vec2 delta,float aa){
       vec2 axis=vec2(-delta.y,delta.x)/max(.001,length(delta));
       vec2 d=abs(q+delta*.5)-abs(delta)*.5-size;
       float side=abs(dot(q,axis))-dot(abs(axis),size);
       return clamp(.5-max(max(d.x,d.y),side)/aa,0.,1.);
     }
     vec3 capPlant(vec3 base,vec2 uv,vec2 view,vec2 sun,float radius,float seed,float pixel,bool loft){
       float rnd=aerialHash(vec2(seed,7.));
       bool bank=radius>6.8;
       float unit=bank?min(2.12,radius*.17):min(1.5,radius*.303);
       float fans=bank?3.:1.+step(.33,rnd);
       vec2 q=uv/unit;
       float aa=max(.035,pixel/unit);
       vec2 center=bank?vec2(1.95,.5-rnd):vec2((rnd-.5)*.7,.48);
       vec2 size=vec2(.5*fans+.17,bank?1.125:.611);
       float height=loft?.49:1.+.19*rnd;
       vec2 c=q-center,t=c+view*height;
       float dark=capExtrude(c,size+.035,sun*height,aa+.16);
       float curb=capBox(c,size+.22,aa);
       base*=1.-.61*max(dark,.83*curb);
       vec3 panel=mix(vec3(.332,.314,.273),vec3(.574,.601,.596),rnd);
       float sides=capExtrude(c,size,view*height,aa);
       base=mix(base,panel*(.22+.18*step(size.y-.1,abs(c.y))),sides);
       vec3 lid=panel;
       if(loft){
         float rib=aerialBand(fract(t.x*1.5)-.5,.075,aa*1.5);
         lid=mix(vec3(.093,.149,.184),vec3(.284,.391,.448),step(0.,t.y));
         lid+=.158*(rib+aerialBand(t.y,.055,aa));
       }else{
         vec2 fan=vec2(fract(t.x+.5*fans)-.5,bank?abs(t.y)-.5:t.y);
         float r=length(fan),rim=aerialBand(r-.402,.039,aa);
         float opening=aerialBand(r,.373,aa);
         float hub=aerialBand(r,.084,aa);
         lid+=.125*rim;
         lid=mix(lid,vec3(.039,.044,.049)+.116*hub,opening);
       }
       base=mix(base,lid,capBox(t,size,aa));
       // Roof access bulkhead beside a cooling bank with a ribbed metal
       // lid and a shadow cast across the adjacent felt.
       if(bank){
         vec2 p=q+vec2(1.91,.33-rnd),s=vec2(1.457,1.057+rnd*.594);
         float h=1.29+.31*rnd;
         vec2 roof=p+view*h;
         float block=capExtrude(p,s,sun*h,aa+.23);
         base*=1.-.62*max(block,.7*capBox(p,s+.19,aa));
         base=mix(base,vec3(.074,.068,.061),capExtrude(p,s,view*h,aa));
         float ridge=aerialBand(fract(roof.x*3.)-.5,.078,min(aa*3.,.95));
         vec3 cover=mix(vec3(.121,.14,.157),vec3(.323,.302,.268),rnd);
         cover*=.99+.36*ridge+.25*(1.-capBox(roof,s-.115,aa));
         base=mix(base,cover,capBox(roof,s+.051,aa));
       }
       return base;
     }
     float capNoise(vec2 p){return texture2D(capField,p/256.).r-.5;}
     vec3 capMembrane(vec3 base,vec2 p){
       float key=floor(base.g*355.+.5);
       if(mod(key,2.)>.5)p=p.yx;
       float cloud=capNoise(p*.17),tar=capNoise(p*.79);
       vec2 sheet=p/vec2(1.02+mod(key,3.)*.185,5.9);
       vec2 aa=clamp(fwidth(p),vec2(.002),vec2(5.));
       sheet.y+=.47*floor(sheet.x);
       vec2 d=(.5-abs(fract(sheet)-.5))*vec2(1.05,5.9);
       vec2 lines=(1.-smoothstep(.015-aa*.5,.015+aa*.5,d))*min(vec2(1.),.048/aa);
       float run=capNoise(floor(sheet)+vec2(.5));
       float damp=smoothstep(.29,.46,cloud+.23*tar);
       return base*(1.+.24*tar+.22*cloud+.11*run-.31*damp-.39*max(lines.x,lines.y));
     }
   `+s.fragmentShader
   // Maintain ordinary centre depth against the rest of the city. Only
   // trust the covered sample if perspective extrapolation strays by
   // over 6% of the distance (or returns a nonfinite value). This also
   // leaves normal and shadow derivatives at the centre of the pixel.
   .replace('#include <logdepthbuf_fragment>',T.ShaderChunk.logdepthbuf_fragment.replace(
     /\bvFragDepth\b/g,'(abs(1.+vViewPosition.z-vFragDepth)<.06*vFragDepth?1.+vViewPosition.z:vFragDepth)'))
   .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
     vec3 aN=normalize(normal*mat3(viewMatrix));
     vec3 aV=normalize(vViewPosition*mat3(viewMatrix));
     float kind=floor(aerialStyle.x+.5),seed=floor(aerialStyle.z+.5);
     float level=aerialSite.z,exposure=aerialSite.w;
     // Ruled panels carry an authored bay phase in the normally
     // constant pitch slot, and a relative floor in the grade channel.
     bool swept=kind==15.;
     bool curtain=kind==7.||swept;
     bool ribbon=kind==6.&&mod(seed,3.)==0.;
     bool office=kind==4.||kind==6.||curtain;
     float metric=max(.001,length(vViewPosition)*.00094);
     float scale=metric*capLens;
     float detail=1.-smoothstep(.95,3.2,scale);
     vec3 light=vec3(0.);
     vec3 base=aerialColor;
     if(kind>=10.&&!swept){
       // Actual roof silhouettes share the wall batch and its light;
       // the emitted vertex height here is relative to each fitting.
       float aa=max(.036,fwidth(level));
       if(kind==10.){
          float hoop=aerialBand(fract(level*1.23)-.5,.061,aa*1.23);
          base*=.86-.47*hoop*detail;
       }else if(kind==12.){
          float louvre=aerialBand(fract(level*2.74)-.5,.21,aa*2.74);
          float band=aerialBand(level-capTop+.137,.139,aa);
          float top=smoothstep(.32,.93,aN.y);
          base*=mix(.396-.237*louvre*detail+.45*band,.897,top);
          if(top>.5)base*=1.+.24*capNoise(aerialSite.xy);
       }else if(kind==11.&&seed>254.){
          // Cast-stone or folded sheet-metal coping. The vertical
          // upstand reads darker than the sky-facing returned edge.
          base*=mix(.68,1.19,smoothstep(.21,.87,aN.y));
       }else if(kind==13.){
          // Octagonal gilded pyramidal crown above Madison Square.
          float edge=1.-clamp(dot(aN,aV),0.,1.);
          base=vec3(.77,.424,.061);
          light=vec3(.335,.181,.032)*(.34+edge*edge);
       }else if(kind==14.)base*=vec3(.251,.27,.293);
     }else if(abs(aN.y)>.7){
       vec4 pad=texelFetch(capPads,ivec2(aerialPad.xy+.5),0);
       base=texelFetch(capTints,ivec2(aerialPad.xy+.5),0).rgb;
       float radius=length(pad.zw);
       if(detail>0.){
         vec2 world=aerialSite.xy+aerialPad.zw;
         ${coatingDetail?'float nycCoating=roofDetailAt(world,base);':''}
         base=mix(base,capMembrane(base,world),detail);
         ${coatingDetail?'base*=mix(1.,nycCoating,detail);':''}
         float pixel=max(.03,length(fwidth(aerialSite.xy))*.638);
         float visibility=(1.-smoothstep(.56,1.96,pixel))*smoothstep(.23,.52,aV.y);
         if(radius>2.5&&visibility>.0){
           vec2 axis=pad.zw/radius;
           mat2 local=mat2(axis.x,-axis.y,axis.y,axis.x);
           vec2 uv=local*(aerialSite.xy-vec2(floor(pad.x*.125)*.03125,pad.y));
           vec2 view=local*aV.xz/max(.92,aV.y);
           vec2 sun=vec2(0.);
           #if NUM_DIR_LIGHTS > 0
             vec3 dir=directionalLights[0].direction*mat3(viewMatrix);
             sun=local*dir.xz/max(.68,dir.y);
           #endif
           bool loft=kind==3.||kind==0.||kind==2.&&mod(seed,3.)==0.;
           base=mix(base,capPlant(base,uv,view,sun,radius,seed,pixel,loft),visibility*.94);
         }
       }
       // Live directional shadows already cover the local neighbourhood.
       exposure=mix(1.,exposure,.18+.72*smoothstep(.62,1.8,metric));
     }else{
       float pitch=max(2.4,aerialStyle.w*.02);
       float span=curtain?1.55:kind==6.?1.78:kind==4.?2.18:kind==3.?2.66:kind==8.?3.37:kind==0.?3.38:kind==2.?2.12:kind==5.?2.68:2.34;
       float x=dot(aerialSite.xy,vec2(aN.z,-aN.x));
       vec2 repeatSize=vec2(span,pitch);
       vec2 cell=vec2(x,level)/repeatSize;
       if(swept)cell=vec2(aerialStyle.w*.03125,level);
       vec2 px=max(fwidth(cell),vec2(.015));
       vec2 q=fract(cell)-.5;
       float wd=curtain||ribbon?.458:kind==6.?.381:kind==0.||kind==3.?.361:kind==1.||kind==2.||kind==8.?.25:kind==4.?.279:.314;
       float ht=curtain?.414:kind==9.?.18:office?.311:.326;
       float lot=aerialHash(vec2(seed+3.,kind+4.));
       if(curtain)ht+=.048*(lot-.45);
       else if(kind==6.){wd=mix(wd,.458,step(.72,lot));ht+=.069*(lot-.45);}
       else if(kind==4.)wd+=.102*(lot-.42);
       if(swept){wd=.396;ht=.365;}
       float trim=1.-smoothstep(.36,1.25,max(px.x,px.y));
       vec2 opening=capGridCover(cell,2.*vec2(wd,ht),px);
       float glass=opening.x*opening.y;
       float noise=aerialHash(floor(cell)+seed);
       float access=swept?1.:.52+.48*smoothstep(0.,26.,level);
       bool bronze=mod(seed,curtain?4.:5.)==1.;
       vec3 metal=bronze?vec3(.141,.10,.069):vec3(.093,.122,.138);
       if(aerialStyle.y<15.5&&kind!=6.&&!curtain)
         base=mix(base,vec3(dot(base,vec3(.32,.56,.12))),.14);
       float spandrel=aerialBand(abs(q.y)-.425,.04,px.y);
       if(swept)base=vec3(.766,.724,.638);
       else if(curtain)base=mix(metal,vec3(.055,.112,.149),.35);
       else if(kind==4.)base=mix(base,metal,.09);
       else if(kind==6.)base=mix(base,metal,.54);
       base*=.898+trim*(.124*spandrel+.067*noise);
       // Match the nearby material's interior light and reflected sky.
       // Sunlight strikes the mullions, blinds vary with each floor.
       float sky=smoothstep(-.04,.58,-aV.y+.084*noise+.12*smoothstep(24.,112.,level));
       float fres=pow(max(0.,1.-dot(aV,aN)),3.);
       float floorStyle=aerialHash(vec2(floor(cell.y),seed));
       float blind=office?smoothstep(.45,.57,floorStyle*.631+noise*.428)
                          *smoothstep(-.13,.06,.365-.51*noise-q.y):smoothstep(.573,.87,noise);
       vec3 back=vec3(.024,.023,.021)+mix(.034,.113*blind,trim)*vec3(1.,.965,.921);
       vec3 outside=mix(vec3(.121,.139,.147),vec3(.66,.887,1.124),sky);
       float skyline=aerialHash(vec2(floor((x-aV.x*21.)*.083),seed));
       outside*=1.+.62*trim*(skyline-.5)*(1.-sky);
       outside*=office?(bronze?vec3(.95,.76,.589):vec3(.66,.908,.97)):vec3(.883,.92,.954);
       float fascia=curtain?1.-smoothstep(-.221-px.y,-.221+px.y,q.y):0.;
       float reflectivity=curtain?.345:office?.217:.17;
       light=(back*(1.-.61*fres)+outside*(reflectivity+.39*fres))*glass*(.98-.27*fascia);
       base*=access*(1.-.936*glass);
       #ifdef AERIAL_CONTEXT
       if(capStrength>0.&&scale<3.9){
          // Avoid multiplying view-space normal noise by world coordinates.
          vec3 site=vec3(aerialSite.x+aerialPad.z,cameraPosition.y-vViewPosition.x*viewMatrix[1].x-vViewPosition.y*viewMatrix[1].y-vViewPosition.z*viewMatrix[1].z,aerialSite.y+aerialPad.w);
          float distant=.82*(1.-smoothstep(2.3,3.9,scale))*capStrength;
          float block=capAccess(site,aN)*distant*smoothstep(.16,.48,scale);
          float trimWeight=.36+.64*trim;
          vec3 daylight=capMirror(site,aN,aV,floorStyle,noise,trim);
          float tone=mod(seed,11.);
          vec3 filterTint=tone<2.?vec3(1.06,.86,.68):tone<4.?vec3(.57,.86,.803):tone<7.?vec3(.67,.906,1.):vec3(.81,.92,.994);
          float coating=curtain?.415:office?.247:.167;
          float floorRead=1.-smoothstep(.44,1.2,px.y);
          float paneVar=.955+.31*(floorStyle-.51)*floorRead+.19*(noise-.48)*trim;
          vec3 reflected=daylight*mix(vec3(.96,.98,1.),filterTint,office?1.:.51)*paneVar;
          vec3 warm=back*mix(vec3(.94,.935,.903),vec3(1.12,1.,.875),noise);
          vec3 lit=(warm*(1.-.76*fres)*(.78+.19*trim)+reflected*(coating+fres*(.93-coating)))*glass*(.978-.28*fascia);
          // A second rhythm survives when the fine sash falls below a
          // pixel. Group offices in bays, breaking up long rental floors
          // with blinds, structural piers and darker service spandrels.
          float stride=(curtain?4.:2.)+mod(seed,3.);
          float interval=10.+mod(seed,11.);
          vec2 module=vec2(stride,interval);
          vec2 column=capGridCover((cell-vec2(0.,.5))/module+.5,vec2(.177,.97)/module,px/module);
          float bayLight=aerialHash(vec2(floor(cell.x/stride),seed+7.))-.5;
          float reading=1.-smoothstep(1.,4.,px.x);
          lit*=1.+reading*(.142*bayLight-.224*column.x);
          float transfer=0.;
          if(office){
             transfer=column.y*smoothstep(21.,36.,level);
             float reveal=.148*trimWeight*transfer;
             lit*=1.-.55*transfer;
             base+=mix(metal,vec3(.28,.27,.26),.35)*(.731*column.x*reading+reveal);
             base*=1.-.38*transfer;
          }else{
             float grime=textureLod(capField,vec2(x*.00022+seed*.019,level*.000126),.3).r;
             base*=.92+.146*grime;
          }
          light=mix(light,lit,distant);
          base*=1.-vec3(.362,.405,.448)*block;
          light*=1.-vec3(.426,.448,.474)*block;
       }
       #endif
       if(swept){
          float bar=capGridCover(cell*vec2(4.,1.)+.5,vec2(.043,.967),px*vec2(4.,1.)).x;
          light*=1.-.44*bar;
       }else{
          // Unitised curtain walls, bands of ribbon windows, and
          // postwar offices with paired vertical piers. Filter the
          // structural bay separately so it survives beyond the sash.
          float head=max(0.,capTop-level);
          float dy=max(.036,px.y*pitch);
          float silhouette=1.-smoothstep(1.35,6.4,dy);
          if(office){
            float bays=curtain?3.+floor(lot*5.):2.+floor(lot*3.);
            float rise=curtain?3.:2.;
            vec2 unit=vec2(bays,rise);
            vec2 group=cell/unit;
            vec2 area=px/unit;
            vec2 column=capGridCover(group+.5,vec2((curtain?.13:.274)/bays,.064/rise),area);
            float readability=1.-smoothstep(.48,1.92,area.x);
            float fin=column.x*readability;
            float folds=aerialHash(vec2(floor(group.x)+3.,seed));
            float run=aerialHash(floor(group)+vec2(seed,7.));
            float daylight=1.+.34*(folds-.5)*readability+.286*(run-.5)*(1.-smoothstep(.25,1.,max(area.x,area.y)));
            float silvery=step(.42,lot);
            vec3 mullion=mix(vec3(.161,.123,.087),vec3(.403,.445,.462),silvery);
            vec3 coatingTone=lot<.16?vec3(.903,.743,.615):lot<.36?vec3(.569,.747,.831):
              lot<.57?vec3(.662,.929,.803):lot<.79?vec3(.754,.902,1.102):vec3(1.076,1.042,.979);
            float mirror=curtain?1.:kind==6.?.81:.51;
            light*=mix(vec3(1.),coatingTone,mirror)*daylight*(1.-.62*fin-.34*column.y);
            base+=mullion*(.67*fin+.38*column.y);
            // The uppermost louvred floor underneath the roof curb.
            float height=curtain?2.32:3.08;
            float vent=aerialBand(head-height*.5,height*.42,dy)*step(44.,capTop)*step(.19,lot);
            float slat=capGridCover(vec2(x*.369,head*2.5)+.5,vec2(.066,.432),vec2(px.x*span*.369,dy*2.5)).y;
            base=mix(base,mix(metal,mullion,.33)*(1.-.41*slat),vent);
            light*=1.-.94*vent;
          }
          // The cap and its recessed shadow line terminate the wall
          // at each measured setback, independent of window pitch.
          float cornice=office?.46:.28+.26*lot;
          float rim=aerialBand(head-.5*cornice,.5*cornice,dy)*silhouette;
          float shadow=aerialBand(head-cornice-.29,.285,dy)*silhouette;
          vec3 stone=office?mix(metal,vec3(.51,.545,.55),lot):aerialColor*1.25+.051;
          base=mix(base,stone,rim)*(1.-.48*shadow);
          light*=1.-min(.98,rim+.62*shadow);
       }
       ${window.CityCoating?`
       if(kind==7.&&aerialStyle.y<10.5){
          vec2 coord=aerialSite.xy+aerialPad.zw;
          coatFacade(base,light,floor(aerialStyle.y+.5),vec3(coord.x,(vViewPosition*mat3(viewMatrix)).y*-1.+cameraPosition.y,coord.y),level,aN,aV,
            clamp(px*vec2(span,pitch),vec2(.003),vec2(9.)));
       }
       `:''}
       exposure=mix(exposure,1.,.64*trim);
       // Past the near blocks the moving sun frustum no longer supplies
       // local occlusion. Retain the ambient shelter and inter-floor
       // contrast where the first rows of buildings meet taller towers.
       float distanceFade=smoothstep(.62,2.37,metric);
       float skyward=smoothstep(.0,.82,level/max(capTop,4.));
       float variation=office?.36:.21;
       float transmittance=1.-.244*(1.-skyward)+variation*(lot-.65);
       base*=mix(vec3(1.),vec3(.77,.81,.891)*transmittance,distanceFade);
       light*=mix(1.,transmittance*(curtain?.73:.67),distanceFade);
       // Restore the directional contrast lost when a few sunlit piers
       // share a pixel with many square metres of shaded window. Keep
       // the specular energy of curtain walls considerably more neutral.
       float haze=smoothstep(.21,.67,metric);
       float facing=max(dot(aN,normalize(vec3(-.395,1.18,.84))),.0);
       float litFace=smoothstep(.125,.593,facing);
       vec3 tone=vec3(.653,.709,.726)+vec3(1.18,1.061,.958)*litFace;
       base*=mix(vec3(1.),tone,haze*(curtain?.27:1.));
       light*=mix(vec3(1.),vec3(.633,.682,.698)+litFace*vec3(.312,.255,.183),haze*(curtain?.33:1.));
       #ifdef CITY_INTERIOR
       if(nxCycle.y>0.||nxCycle.x>0.){
         light=nxOutside(light);
         if(kind!=9.&&glass>.001){
           // Integrate glazing at the same pixel footprint as the daytime
           // skin. Tenant colour survives the flight past a tower, while
           // a block on the horizon contributes only its average energy.
           vec3 inside=nxTenancy(cell,seed,office?1.:0.,px);
           float dy=max(.035,px.y*pitch);
           float cap=swept?1.:smoothstep(-dy*.48,dy*.48,capTop-level-(office?2.1:.41));
           float shell=(.834-.372*fres)*(.973-.432*blind*trim);
           float room=(1.-.89*fascia)*(.824+.31*noise*trim);
           float road=swept?1.:smoothstep(-1.,.9,level);
           float farLight=mix(1.,.39,distanceFade);
           light+=inside*(glass*cap*shell*room*road*farLight);
         }
       }
       #endif
     }
     diffuseColor.rgb=base*exposure;
     totalEmissiveRadiance+=light*mix(.49,1.,exposure);
   `)
   coatingDetail?.install(s)
   if(enabled)k.skyProbe?.(s)
   k.night?.emission(s)
 }
 return mat
}
// Locate a conservative service pad on a top plate. The minimum distance
// to any boundary and excluding courtyard plates keep machinery on roofs.
// Work directly in signed 1/32 m grid space. Outer-ring long edge gives
// the axes for cooling banks. A radius of zero leaves bare membrane.
function fitPad(pos,origin,end,x,z,out,at){
 let inside=false,clear=1024*18*18,longest=0,u=1,v=0
 for(let a=origin,b=end-10;a<end;b=a,a+=10){
   const ax=pos[a]-x,az=pos[a+2]-z,bx=pos[b]-x,bz=pos[b+2]-z
   if((az>0)!==(bz>0)&&ax+az*(bx-ax)/(az-bz)>0)inside=!inside
   const dx=bx-ax,dz=bz-az,d=dx*dx+dz*dz
   if(d>longest){longest=d;u=dx;v=dz}
   const t=d?Math.max(0,Math.min(1,-(ax*dx+az*dz)/d)):0
   clear=Math.min(clear,(ax+t*dx)**2+(az+t*dz)**2)
 }
 if(!inside||!longest||clear<82*82)return
 const f=Math.sqrt(clear/longest)/32
 out[at+2]=u*f;out[at+3]=v*f
}
function silhouette(k,skip,buffer,marks){
 const T=k.T,h=k.height||(()=>0)
 const data=ArrayBuffer.isView(buffer)?new DataView(buffer.buffer,buffer.byteOffset,buffer.byteLength):new DataView(buffer)
 let off=0
 const u8=()=>data.getUint8(off++),u16=()=>{off+=2;return data.getUint16(off-2,true)}
 const s16=()=>{off+=2;return data.getInt16(off-2,true)},u32=()=>{off+=4;return data.getUint32(off-4,true)}
 function count(){const n=u8();return n===255?u16():n}
 if(u32()!==0x31464e4d)throw Error('Unknown silhouette format')
 const chunks=u16()
 if(unit!==u16())throw Error('Silhouette tile size mismatch')
 const bins=u32(),filtered=new Set([...skip].map(Number))
 // Retain measured skyline elevations for ordinary neighborhood blocks.
 // Key these by the *actual building owner*, independently of ground tile
 // lifetime. This prevents distant buildings disappearing during a jump
 // or overlapping a custom block during an asynchronous shader handoff.
 const owners=new Map(),sections=new Map()
 const grouped=marks&&!new URLSearchParams(location.search).has('legacyHorizon')
 if(grouped)for(const site of marks.places){
    const ids=site.p.bins
    if(!ids?.length||site.p.noSkyline||site.name==='liberty')continue
    // Decks, fields and park elements replace false-positive buildings
    // in the municipal footprint data. Only hide these once.
    if(/^(isle|henryHudson|broadwayBridge|highline|highbridge|marbleHillEl|inwoodEl)/i.test(site.name))continue
    for(const id of ids)owners.set(+id,site)
 }
 function span(rows,owner,attribute,first,end){
    if(end<=first)return
    let list=rows.get(owner)
    if(!list)rows.set(owner,list=[])
    const tail=list[list.length-1]
    if(tail&&tail.attribute===attribute&&tail.end===first)tail.end=end
    else list.push({attribute,first,end,copy:null})
 }
 function show(rows,value){
    if(!rows)return
    for(const row of rows){
      const {attribute,first,end,copy}=row
      if(value&&!copy||!value&&copy)continue
      const indices=attribute.array
      if(value){indices.set(copy,first);row.copy=null}
      else{row.copy=indices.slice(first,end);indices.fill(0,first,end)}
      const changes=attribute.updateRanges
      if(changes[0]?.count!==indices.length){
        if(changes.length<32)attribute.addUpdateRange(first,end-first)
        else {attribute.clearUpdateRanges();attribute.addUpdateRange(0,indices.length)}
      }
      attribute.needsUpdate=true
    }
 }
 // One texel per polygon, sampled only on visible roofs. This leaves
 // both geometry memory and the on-disk silhouette unchanged.
 const pads=new Float32Array(512*256*4)
 const layouts=new T.DataTexture(pads,512,256,T.RGBAFormat,T.FloatType)
 const colors=new Uint8Array(512*256*4),cursor=new T.Color()
 const tints=new T.DataTexture(colors,512,256)
 tints.colorSpace=T.SRGBColorSpace
 const mat=citySurface(T,layouts,tints,k),batches=[],tiles=new Map()
 // Only retain plans requested by detailed districts. Heights are relative
 // to ground, with shared edges exactly aligned to the distant mesh.
 const retain=window.CitySetbackBins,plansByBin=k.setbackRings=new Map()
 let total=0,record=0,retiered=0,cisterns=0,houses=0,copings=0,copingVertices=0
 // These lots have corrected outline stacks in Chelsea West, after the
 // borough survey was compiled. Restrict runtime triangulation to them.
 const revised=new Set([1014130,1090386,1016880,1088910,1088749,1091575,1087769,1089831,1089807,1090682,1012253,1009217,1087083])
 for(let i=0;i<chunks;i++){
   const cx=s16(),cz=s16(),points=u32(),elements=u32(),parts=u8()
   // Bounded staging space. Additional details participate in the same
   // tile masks, rank cutoffs and draw calls as the wall underneath.
   const capacity=Math.min(65534,points*2+2048)
   const pos=new Int16Array(capacity*5),paint=new Uint8Array(capacity*4),index=new Uint16Array(elements+9216)
   const ranks=new Uint32Array(8),attribute=new T.BufferAttribute(index,1)
   const g=new T.BufferGeometry()
   let vertex=0,idx=0,minX=32767,minZ=32767,maxX=-32768,maxZ=-32768,minY=32767,maxY=-32768
   let extra=0,perimeter=0
   function corner(x,y,z,style,variant,seed,pitch,grade,sun){
      const at=vertex*5,t=vertex*4
      pos[at]=x;pos[at+1]=y;pos[at+2]=z;pos[at+3]=sun;pos[at+4]=grade
      paint[t]=style;paint[t+1]=variant;paint[t+2]=seed;paint[t+3]=pitch
      minX=Math.min(x,minX);maxX=Math.max(x,maxX);minZ=Math.min(z,minZ);maxZ=Math.max(z,maxZ)
      minY=Math.min(y,minY);maxY=Math.max(y,maxY)
      vertex++
   }
   // Wall strips and a lid around two equal-count horizontal rings.
   function strip(begin,n,cap){
     for(let i=0;i<n;i++){
       const a=begin+2*i,b=i===n-1?begin:a+2
       index[idx++]=a;index[idx++]=b;index[idx++]=a+1
       index[idx++]=b;index[idx++]=b+1;index[idx++]=a+1
       if(cap&&i&&i<n-1){
          index[idx++]=begin+1;index[idx++]=a+1;index[idx++]=b+1
       }
     }
   }
   function stack(x,y,z,c,s,n,w,d,r,h,kind,tint,cap=true){
     const begin=vertex
     for(let j=0;j<n;j++){
       const angle=(j+.5)*Math.PI*2/n
       const u=n===4?(j<2?w:-w):w*Math.sin(angle),v=n===4?(j===0||j===3?d:-d):d*Math.cos(angle)
       const dx=32*(u*c-v*s),dz=32*(u*s+v*c)
       corner(Math.round(x+dx),y,Math.round(z+dz),kind,tint,0,0,40,182)
       corner(Math.round(x+dx*r),y+Math.round(32*h),Math.round(z+dz*r),kind,tint,0,0,40+Math.round(h*10),242)
     }
     strip(begin,n,cap)
   }
   // Follow the actual perimeter, including chamfered corners. Reject
   // courtyards, edges not facing away from the pad, and slivers so the
   // inner return stays over the plate. All three faces share a ring.
   function coping(origin,n,x,z,y,radius,type,bin){
     if(n<3||n>14||radius<4.05||perimeter+4*n>Math.min(480,capacity-2*points-1568))return
     const end=origin+10*n
     for(let a=origin,b=end-10;a<end;b=a,a+=10){
       const dx=pos[a]-x,dz=pos[a+2]-z,ux=pos[b]-x,uz=pos[b+2]-z
       if(ux*dz-uz*dx>=0||dx*dx+dz*dz>radius*radius*14200)return
       if((dx-ux)**2+(dz-uz)**2<32*32)return
     }
     const inner=1-.235/radius,top=y+13+bin%11
     const tint=type===7?bin%3?20:27:type===6?21:bin%2?19:17
     const start=vertex
     for(let a=origin;a<end;a+=10){
       const u=pos[a],v=pos[a+2],U=Math.round(x+(u-x)*inner),V=Math.round(z+(v-z)*inner)
       corner(u,y,v,11,tint,255,0,40,210)
       corner(u,top,v,11,tint,255,0,46,243)
       corner(U,top,V,11,tint,255,0,46,243)
       corner(U,y,V,11,tint,255,0,40,133)
     }
     for(let i=0;i<n;i++)for(let side=0;side<3;side++){
       const a=start+4*i+side,b=i+1===n?start+side:a+4
       index[idx++]=a;index[idx++]=b;index[idx++]=a+1
       index[idx++]=b;index[idx++]=b+1;index[idx++]=a+1
     }
     perimeter+=4*n;copings++;copingVertices+=4*n
   }
   function amended(bin,plans,base,type,tone){
      const tiers=plans[16],roof=tiers.at(-1)[0]*.01
      const pitch=Math.min(255,Math.round((roof-plans[6]*.01)*50/(plans[5]-1)))
      for(const [end,p,,low] of tiers){
        const begin=vertex,ring=[],n=p.length/2
        const curtain=bin===1088749&&low>=5564||bin===1012253
        const style=(curtain?7:type)|((record>>8&15)<<4),color=(curtain?30:tone)|((record>>12&7)<<5)
        const padLo=(record&255)<<8,padHi=(record>>15)<<14
        for(let i=0;i<n;i++){
          const x=Math.round((p[2*i]*.01-cx)*32),z=Math.round((p[2*i+1]*.01-cz)*32)
          ring.push(new T.Vector2(x,z))
          for(const y of [low||-320,end])
            corner(x,Math.round(32*(base+y*.01)),z,style,color,bin&255,pitch,padHi|(40+Math.round(y*.1)),padLo|(y===end?254:207))
        }
        strip(begin,n,false)
        for(const [a,b,c] of T.ShapeUtils.triangulateShape(ring,[])){
          index[idx++]=begin+c*2+1;index[idx++]=begin+b*2+1;index[idx++]=begin+a*2+1
        }
        const colorHex=k.roofTones.get(cursor,bin,bin+record).getHex(),off=record++*4
        colors[off]=colorHex>>16;colors[off+1]=colorHex>>8;colors[off+2]=colorHex;colors[off+3]=255
      }
      // Chelsea: the twisting towers and solid travertine caps stay in
      // their own building's original index span. Reuse both the roof
      // record and the ruled sections from chelseaWest on each switch.
      const twist=window.OneHighLine?.get(bin)
      if(twist){
        const {sections,n,cols,podium,pitch,top,height,screen}=twist
        const face=(p,y,style,u,v,tint)=>corner(Math.round((p[0]-cx)*32),
          Math.round((base+y)*32),Math.round((p[1]-cz)*32),style,tint,bin&255,u,40+10*v,246)
        const slot=record-1
        for(let i=0;i<6;i++){
          const j=(i+1)%6
          for(let l=0;l<=n;l++){
             const a=vertex,u=32*cols[i],y=podium+l*pitch
             face(sections[l][i],y,15,0,l,18)
             face(sections[l][j],y,15,u,l,18)
             if(l===n)continue
             index[idx++]=a;index[idx++]=a+1;index[idx++]=a+2
             index[idx++]=a+2;index[idx++]=a+1;index[idx++]=a+3
          }
        }
        const begin=vertex
        for(let p of sections[n])corner(Math.round((p[0]-cx)*32),Math.round((base+top)*32),
          Math.round((p[1]-cz)*32),9|((slot>>8&15)<<4),18|((slot>>12&7)<<5),0,0,
          (slot>>15)<<14|40,241|((slot&255)<<8))
        for(let i=1;i<5;i++){index[idx++]=begin;index[idx++]=begin+i;index[idx++]=begin+i+1}
        const lid=vertex
        for(const p of screen){face(p,top,11,0,0,21);face(p,height,11,0,0,21)}
        strip(lid,screen.length,true)
        return Math.round(height*10)
      }
      if(bin===1016880){
        // Match the centre and rings of chelseaWest.goldRoof down to its
        // bronze louvres. Keep the pyramid during the full LOD handoff.
        const c=Math.cos(.062),s=-Math.sin(.062)
        const X=(80.48*c+2599.46*s-cx)*32,Z=(80.48*s-2599.46*c-cz)*32
        const ring=(bottom,top,d,r,kind,tint)=>stack(X,Math.round((base+bottom)*32),Z,c,s,8,d,d,r/d,top-bottom,kind,tint)
        ring(153.99,155.16,18.646,18.457,11,16)
        ring(155.16,159.36,18.086,17.666,12,9)
        ring(159.36,184.842,17.666,1.199,13,10)
        ring(184.842,188.06,1.199,.117,13,10)
        return 1881
      }
      return Math.round(roof*10)
   }
   attribute.setUsage(T.DynamicDrawUsage)
   if(points>=32768)throw Error('Silhouette chunk overflow')
   for(let j=0;j<parts;j++){
     const band=u8(),n=u16(),rank=band>>4,first=idx
     total+=n
     const tile=(cx/unit+(band&3))+'_'+(cz/unit+((band>>2)&3))
     for(let r=0;r<n;r++){
       const bin=u32(),schedule=u8(),rawVariant=u8(),step=u8(),plates=count(),X=cx+s16()/32,Z=cz+s16()/32
       const skin=window.CityEnvelopes?.get(bin),type=skin?.[0]??schedule
       const variant=skin?.[1]??window.CityStyle?.palette(bin,type,rawVariant)??rawVariant
       const site=owners.get(bin),from=idx
       const override=site&&revised.has(bin)&&
         (k.cityRows?.get(String(bin))||window.RegalCinema?.skyline?.(bin))
       const amend=override?.[16]?.length
       const exclude=filtered.has(bin)&&!site,base=exclude?0:h(X,Z)||0
       const plans=retain?.has(bin)&&!exclude&&!amend?[]:null
       if(plans)plansByBin.set(bin,plans)
       let floor=0,top=0
       for(let p=0;p<plates;p++){
         const bits=u16(),rings=(bits&32768)?count():1,tri=(bits&16384)?count():0,level=bits&16383
         if(top!==level){floor=top;top=level}
         const y=floor||-32,low=Math.round((base+y*.1)*32),high=Math.round((base+top*.1)*32)
         const origin=vertex,plate=plans?[]:null
         let size=0,left=32767,right=-32768,back=32767,front=-32768
         const offset=record*4,shape=type|((record>>8&15)<<4),tone=variant|((record>>12&7)<<5)
         const padLo=(record&255)<<8,padHi=(record>>15)<<14
         for(let l=0;l<rings;l++){
           const m=count(),begin=vertex
           size+=m
           if(exclude||amend){off+=m*5;continue}
           for(let t=0;t<m;t++){
             const x=s16(),z=s16(),shade=u8(),a=vertex*5
             left=Math.min(left,x);right=Math.max(right,x);back=Math.min(back,z);front=Math.max(front,z)
             pos[a]=pos[a+5]=x;pos[a+2]=pos[a+7]=z
             pos[a+1]=low;pos[a+6]=high
             pos[a+3]=padLo|Math.round(shade*(floor?.91:.75));pos[a+8]=padLo|shade
             pos[a+4]=padHi|(y+40);pos[a+9]=padHi|(top+40)
             const q=vertex*4
             paint[q]=paint[q+4]=shape;paint[q+1]=paint[q+5]=tone
             paint[q+2]=paint[q+6]=bin&255;paint[q+3]=paint[q+7]=step
             minX=Math.min(x,minX);maxX=Math.max(x,maxX);minZ=Math.min(z,minZ);maxZ=Math.max(z,maxZ)
             const next=t===m-1?begin:vertex+2
             index[idx++]=vertex;index[idx++]=next;index[idx++]=vertex+1
             index[idx++]=next;index[idx++]=next+1;index[idx++]=vertex+1
             vertex+=2
           }
           if(plate){
             const ring=[]
             for(let a=begin*5;a<vertex*5;a+=10)ring.push([cx+pos[a]/32,cz+pos[a+2]/32])
             plate.push(ring)
           }
         }
         if(plate)plans.push([top/10,plate[0],plate.slice(1),floor/10])
         if(exclude||amend){off+=tri*3*(size>255?2:1);continue}
         if(++record>131072||top+40>16383)throw Error('Skyline attribute overflow')
         const x=Math.round((left+right)/2),z=Math.round((front+back)/2)
         pads[offset]=x*8+((bin+p)&7);pads[offset+1]=z/32
         const code=k.roofTones.get(cursor,bin,bin+p).getHex()
         colors[offset]=code>>16;colors[offset+1]=code>>8;colors[offset+2]=code;colors[offset+3]=255
         // Keep podiums and the roofs around existing survey penthouses
         // clear. The streamed near layer also decorates the highest tier.
         if(p===plates-1&&rings===1&&top>=32&&Math.min(right-left,front-back)>163)
           fitPad(pos,origin*5,vertex*5,x,z,pads,offset)
         minY=Math.min(minY,low);maxY=Math.max(maxY,high)
         if(tri){
           if(size>255)for(let t=0;t<tri*3;t++)index[idx++]=origin+1+2*u16()
           else for(let t=0;t<tri*3;t++)index[idx++]=origin+1+2*u8()
         }else for(let t=1;t<size-1;t++){
           index[idx++]=origin+1;index[idx++]=origin+1+2*t;index[idx++]=origin+3+2*t
         }
         if(k.eco||p!==plates-1||top<154||extra>=992)continue
         const dx=pads[offset+2],dz=pads[offset+3],radius=Math.hypot(dx,dz)
         if(radius<2.7)continue
         if(top>=660&&rings===1&&type!==8)coping(origin*5,size,x,z,high,radius,type,bin)
         const c=dx/radius,s=dz/radius
         // Only model visible wooden tanks for inspected buildings. Match
         // CityRoofs' dimensions. On a broad top plate leave the separate
         // plant bank clear. The collision-free circle is in metres.
         if(type<6&&top<1540&&window.CityRoofTankCount?.(bin)){
           let v=Math.imul(bin^bin>>>16,0x7feb352d)
           v=Math.imul(v^v>>>15,0x846ca68b)
           const seed=(v^v>>>16)>>>0
           const r=1.52+(seed%11)*.036,H=1.69+(seed%8)*.235
           const y=high+Math.round(32*H),d=2.16*r
           const shift=radius>7.1?Math.min(.63*radius,radius-r-.52)*32*(seed%2?1:-1):0
           const X=x-s*shift,Z=z+c*shift
           stack(X,high,Z,c,s,4,r*.643,r*.643,1,H,14,29,false)
           stack(X,y,Z,c,s,6,r,r,1,d,10,seed%2?24:9,false)
           stack(X,y+Math.round(d*32),Z,c,s,6,r+.11,r+.11,.068,r*.535,11,seed%2?20:29)
           if(!shift)pads[offset+2]=pads[offset+3]=0
           extra+=32;cisterns++
         }else if(top>=473&&type!==8&&radius>5.75){
           const width=Math.min(5.78,radius*.55),depth=Math.min(3.21,radius*.338)
           const shift=radius*.23*32*(bin%2?1:-1)
           const X=x+c*shift,Z=z+s*shift,H=type===7?2.59+(bin%5)*.399:3.16
           stack(X,high,Z,c,s,4,width,depth,1,H,12,bin%2?20:31)
           if(radius>8.4){
             const move=radius*.59*32*(bin%2?-1:1)
             stack(x+c*move,high,z+s*move,c,s,4,radius*.157,depth*.886,1,1.63,12,19)
             extra+=8
           }
           pads[offset+2]=pads[offset+3]=0
           extra+=8;houses++
         }
       }
       if(amend){
         top=amended(bin,override,base,type,variant)
         retiered++
       }
       if(site){
         // A district can be anchored on a short building beside a tower.
         // Keep the tallest measured plate, including the local street
         // elevation, for the distance test above the neighbourhood.
         site.surveyTop=Math.max(site.surveyTop||0,base+top*.1)
         site.surveyHeight=Math.max(site.surveyHeight||0,top*.1)
         span(sections,site,attribute,from,idx)
         const list=sections.get(site)
         if(idx>from)list.count=(list.count||0)+1
       }else span(tiles,tile,attribute,from,idx)
     }
     ranks[rank]+=idx-first
   }
   if(!idx)continue
   for(let i=1;i<8;i++)ranks[i]+=ranks[i-1]
   if(idx>index.length||vertex>capacity||record>131072||!Number.isFinite(minY+maxY))throw Error('Bad silhouette data')
   const source=new T.InterleavedBuffer(pos.slice(0,vertex*5),5)
   g.setAttribute('position',new T.InterleavedBufferAttribute(source,3,0))
   g.setAttribute('boroughGrade',new T.InterleavedBufferAttribute(source,2,3))
   g.setAttribute('boroughStyle',new T.BufferAttribute(paint.slice(0,vertex*4),4))
   attribute.array=index.slice(0,idx);attribute.count=idx;g.setIndex(attribute)
   const center=new T.Vector3((minX+maxX)*.5,(minY+maxY)*.5,(minZ+maxZ)*.5)
   g.boundingSphere=new T.Sphere(center,.5*Math.hypot(maxX-minX,maxY-minY,maxZ-minZ)+1)
   const mesh=new T.Mesh(g,mat)
   mesh.position.set(cx,0,cz);mesh.scale.setScalar(1/32);mesh.updateMatrix()
   mesh.matrixAutoUpdate=false;mesh.castShadow=false;mesh.receiveShadow=true
   mesh.name='Skyline • survey';mesh.visible=false
   batches.push({mesh,ranks,top:maxY/32,x0:cx+minX/32,x1:cx+maxX/32,z0:cz+minZ/32,z1:cz+maxZ/32})
 }
 if(off!==data.byteLength||total!==bins)throw Error('Truncated silhouette data')
 layouts.needsUpdate=tints.needsUpdate=true
 for(const row of batches)k.scene.add(row.mesh)
 let regular=0,author=0
 // These are the actual draw ranges that plan() updates for the current
 // eye height. A complete survey can still lie beyond a street's fog cut.
 const drawRanges=new Map(batches.map(({mesh})=>[mesh.geometry.index,mesh.geometry.drawRange]))
 for(const [o,section] of sections){
   for(const row of section)row.range=drawRanges.get(row.attribute)
   o.surveyVisible=()=>section.every(row=>row.range.count>=row.end)
   o.silhouette=value=>show(section,value)
   const n=o.p.bins.length
   o.surveyComplete=n>0&&section.count===n
   // Keep authored spires, crowns and towers. The cutover for the large
   // residential groups uses their full measured roof tiers instead of
   // a second set of custom box meshes hundreds of metres away.
   const common=o.p.survey||n>=5&&o.b.h<185&&/\d/.test(o.name)
   const unique=o.p.keepFar||o.p.bins.some(v=>+v===1022553||+v===1091007||+v===1091006||+v===1089218||+v===1090034)
   if(common&&section.count===n&&!unique){
      o.batched=true;regular+=n
   }else author+=n
 }
 const ranges=[6500,6050,5540,4850,4090,3490,2590,1820]
 return {
   survey:{regular,author,sites:sections.size,plates:record,meshes:batches.length,retiered,cisterns,houses,copings,copingVertices},
   visible(id,value){show(tiles.get(id),value)},
   plan(x,z){
     const altitude=(k.eye?.y||0)-(h(x,z)||0)
     const air=Math.min(1,Math.max(0,(altitude-35)/600))
     // At sidewalk level the dense city fog masks distant low roofs.
     // Release that limit before a flight clears the local skyline.
     // On a clear harbor crossing the shoreline is visible from deck
     // height too. Keep the towers behind Battery Park continuous there.
     const view=Math.min(1,Math.max(0,(altitude-9)/60,(z-2410)/1050,.74*(k.openPark||0)))
     const budget=((k.eco?.72:.92)+.08*air)*(.62+.38*view)
     const shadowRange=k.flying?Math.min(2600,560+Math.max(0,k.eye.y)*4):altitude>100?210:0
     for(const {mesh,ranks,top,x0,x1,z0,z1} of batches){
       const dx=Math.max(0,x0-x,x-x1),dz=Math.max(0,z0-z,z-z1),d2=dx*dx+dz*dz
       let rank=7
       while(rank>=0){
         const reach=(ranges[rank]+air*rank*132)*(rank<2?.99:budget)
         if(d2<=reach*reach)break
         rank--
       }
       const end=rank>=0?ranks[rank]:0
       mesh.visible=end>0
       // Walking on an observation terrace retains the small rail shadow
       // map. Only a nearby tower can reach it, not a street-level roof.
       mesh.castShadow=mesh.visible&&d2<shadowRange*shadowRange&&(k.flying||top>k.eye.y-130)
       mesh.geometry.setDrawRange(0,end)
     }
   }
 }
}
window.CitySkyline=function(k,rows,skip,data,marks){
 let layer
 if(data){
   try{layer=silhouette(k,skip,data,marks)}
   catch(error){console.warn('Survey skyline unavailable',error)}
 }
 if(!layer)layer=legacy(k,rows||[],skip)
 land(k)
 return layer
}
function legacy(k,rows,skip){
 const T=k.T,scene=k.scene,blocks=new Map(),byTile=new Map(),ry=theta-radians*29
 const mat=new T.MeshLambertMaterial({vertexColors:false})
 mat.onBeforeCompile=s=>{
  s.vertexShader='attribute vec4 cityRect; varying vec3 skyl;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   if(cityRect.w<.5)transformed*=0.;
   skyl=vec3(uv.x*(abs(normal.x)>.5?cityRect.y:cityRect.x),uv.y*cityRect.z,abs(normal.y));
  `)
  s.fragmentShader='varying vec3 skyl;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec2 g=fract(skyl.xy/vec2(2.36,3.61));
   float threshold=smoothstep(.16,.22,min(g.x,1.-g.x))*smoothstep(.113,.191,min(g.y,1.-g.y));
   float mask=(1.-smoothstep(1.2,5.,length(fwidth(skyl.xy))))*threshold;
   if(skyl.z<.5)diffuseColor.rgb*=mix(vec3(.84),vec3(.38,.47,.57),mask);
  `)
 }
 const col=new T.Color(),q=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),ry)
 const pos=new T.Vector3(),size=new T.Vector3(),matrix=new T.Matrix4()
 let bucket=new Map()
 for(const entry of rows){
   let [id,x,z]=entry
   if(skip.has(String(id)))continue
   const bid=Math.floor(x/740)+'_'+Math.floor(z/740)
   if(!bucket.has(bid))bucket.set(bid,[])
   bucket.get(bid).push(entry)
 }
 for(const [bid,arr] of bucket){
   const g=new T.BoxGeometry(1,1,1),mesh=new T.InstancedMesh(g,mat,arr.length),dim=new T.InstancedBufferAttribute(new Float32Array(arr.length*4),4)
   g.setAttribute('cityRect',dim)
   let [x,z]=bid.split('_').map(v=>Number(v)*740+370)
   for(let i=0;i<arr.length;i++){
    const [id,a,b,w,d,h,type,v]=arr[i],base=k.height?.(a,b)||0
    pos.set(a,base+h*.5-.75,b);size.set(w*.918,h+1.5,d*.93)
    mesh.setMatrixAt(i,matrix.compose(pos,q,size))
    mesh.setColorAt(i,col.setHex(type===7?0x718896:CityPalette[v]))
    dim.setXYZW(i,w,d,h,1)
    const t=Math.floor(a/unit)+'_'+Math.floor(b/unit)
    if(!byTile.has(t))byTile.set(t,[])
    byTile.get(t).push({dim,i})
   }
   mesh.name='Skyline';mesh.matrixAutoUpdate=false;mesh.castShadow=false;mesh.receiveShadow=false
   mesh.computeBoundingSphere()
   scene.add(mesh);blocks.set(bid,{mesh,x,z})
 }
 return {
  visible(id,value){for(let {dim,i} of byTile.get(id)||[]){dim.setW(i,value?1:0);dim.needsUpdate=true}},
  plan(x,z){for(let a of blocks.values())a.mesh.visible=Math.abs(a.x-x)<3550&&Math.abs(a.z-z)<3550}
 }
}
function land(k){
 const T=k.T
 if(!k.survey?.city?.shore?.length)return
 const shore=k.inGroup('Manhattan land',()=>{
  for(const p of k.survey.city.shore){
   const shape=p.map(([x,z])=>new T.Vector2(x,z))
   const index=T.ShapeUtils.triangulateShape(shape,[]).flat().reverse()
   let g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(shape.flatMap(t=>[t.x,-.28,t.y]),3))
   g.setIndex(index);g.computeVertexNormals()
   k.add(g,0x5f625b)
  }
 })
 const sea=new T.MeshLambertMaterial({color:0x5f625b})
 sea.defines={...sea.defines,TERRAIN_DEPTH:1}
 sea.onBeforeCompile=sh=>{
  sh.vertexShader='varying vec2 coastXZ;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n coastXZ=(modelMatrix*vec4(position,1.)).xz;')
  sh.fragmentShader='varying vec2 coastXZ;\n'+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    ${CityGeo.stationOpening('coastXZ')}
    ${window.CityTribecaPiers?.opening?.('coastXZ')||''}
    vec2 p=(coastXZ-vec2(-1817.0763,-1389.1349));
    p=mat2(.998032,.062706,-.062706,.998032)*p;
    // Little Island and both gangways, including the tidal basin up to
    // the quay. The simplified borough outline spans this entire area.
    float pier55Edge=p.y< -63.5?82.17:p.y<5.82?110.22+.351*p.y:107.72;
    if((abs(p.x)<53.&&abs(p.y)<53.)||(p.x>3.&&p.x<pier55Edge&&p.y> -78.&&p.y<22.))discard;
   `)
 }
 for(let o of shore.children){o.castShadow=false;o.material=sea}
}
})()
