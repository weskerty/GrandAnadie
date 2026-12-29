// SoHo material library. Finish classes follow our architectural schedule
// (NYC LPC landmark inventory, https://data.cityofnewyork.us/d/gpmc-yuvp).
// All surface detail, colour and ageing are procedural interpretations.
// Elevation maps use the local model alone; no photographs or map tiles.
// These static projections omit parked traffic, pedestrians and reflection
// recursion. Beyond the model, a synthetic street supplies distant glints.
;window.parts.materials=function(k){
 const T=k.T,random=k.rng(457921),cache=new Map()
 // A repeatable pore / weathering field. Mipmaps integrate roughness and
 // blemishes as the eye moves away from the block.
 const N=512, pixels=new Uint8Array(N*N*4),f=new Float32Array(N*N)
 function octave(n,amp){
   const row=new Float32Array(n*n)
   for(let i=0;i<row.length;i++)row[i]=random()-.5
   for(let y=0;y<N;y++){
     const v=y*n/N,j=Math.floor(v),j0=j*n,j1=((j+1)%n)*n,ry=v-j,b=ry*ry*(3-2*ry)
     for(let x=0;x<N;x++){
       const u=x*n/N,i=Math.floor(u),t=(i+1)%n,rx=u-i,a=rx*rx*(3-2*rx)
       f[y*N+x]+=amp*((1-b)*(row[j0+i]*(1-a)+row[j0+t]*a)+b*(row[j1+i]*(1-a)+row[j1+t]*a))
     }
   }
 }
 for(let c=0;c<4;c++){
   f.fill(0)
   const start=[4,32,256,8][c]
   for(let n=start;n<=N;n*=2)octave(n,.58*Math.pow(start/n,.51))
   for(let i=0;i<N*N;i++)pixels[4*i+c]=Math.min(255,Math.max(0,Math.round(127.5+f[i]*320)))
 }
 const noise=new T.DataTexture(pixels,N,N,T.RGBAFormat)
 noise.generateMipmaps=true;noise.wrapS=noise.wrapT=T.RepeatWrapping
 noise.magFilter=T.LinearFilter;noise.minFilter=T.LinearMipmapLinearFilter;noise.needsUpdate=true
 const patina={value:noise},east={value:null},west={value:null},ready={value:0}

 // Probe space: longitudinal streets look +/- X with station = -Z.
 // The four transverse streets look +/- Z with station = X.
 // Positive facing cameras see station decrease across the image.
 const district=`
 uniform sampler2D gaEast,gaWest;
 uniform float gaReady;
 float gaCross(float z){
   return z< -72.?(z< -234.5?-315.:-154.):(z<72.5?10.:135.);
 }
 float gaCrossWidth(float z){return z==10.?10.:9.;}
 float gaAvenue(float x){return floor(x/75.+.5)*75.;}
 vec3 gaReflectDistrict(vec3 pos,vec3 ray,float mip){
   float cx=gaAvenue(pos.x),cz=gaCross(pos.z);
   float W=gaCrossWidth(cz);
   vec2 delta=pos.xz-vec2(cx,cz);
   float xx=abs(delta.x),zz=abs(delta.y);
   vec2 travel=(vec2(7.7,W)-sign(ray.xz)*delta)/max(abs(ray.xz),vec2(.001));
   // At an intersection both projections are possible; choose the first
   // solid side. A ray looking along the road sees the opening.
   float hz=pos.z+ray.z*travel.x,hx=pos.x+ray.x*travel.y;
   float nearest=gaCross(hz);
   float gapX=abs(hz-nearest)-gaCrossWidth(nearest);
   float gapZ=abs(hx-gaAvenue(hx))-7.7;
   bool along=xx<11.5 && (zz>=W+3.8||travel.x<0.||
                (travel.y<0.||((travel.x<travel.y||gapZ<0.)&&gapX>0.)));
   if(xx>=11.5&&zz>=W+3.8)along=abs(ray.x)>abs(ray.z);
   float t=along?travel.x:travel.y;
   float local=along?xx:zz;
   if(t<0.||local>14.)t=12./max(abs(along?ray.x:ray.z),.003);
   vec3 point=pos+t*ray;
   float hit=along?-point.z:point.x;
   float s=along?ray.x:ray.z;
   float gap=along?gapX:gapZ;
   float texY=clamp(point.y/36.,.014,.986);
   float u,v;
   float quality;
   if(along){
     quality=1.-smoothstep(0.,4.,max(max(-144.-hit,hit-324.),max(abs(cx)-75.,xx-8.5)));
     bool north=hit>154.;
     if(cx==0.){
       u=north?(hit-148.)/180.:(hit+148.)/308.;
       v=north?368.+400.*texY:368.*texY;
     }else{
       u=(hit+148.)/476.;
       v=(cx<0.?768.:992.)+224.*texY;
     }
   }else{
     quality=1.-smoothstep(0.,4.,max(abs(hit)-83.,zz-W-1.));
     float column=cz==135.||cz== -154.?.5:0.;
     u=(hit+88.)/176.;
     v=(cz<0.?1216.:1472.)+256.*texY;
     u=column+clamp(s>0.?1.-u:u,.009,.991)*.5;
   }
   if(along&&s>0.)u=1.-u;
   vec2 uv=vec2(clamp(u,.004,.996),v/1728.);
   vec3 e=texture2D(gaEast,uv,mip).rgb;
   vec3 w=texture2D(gaWest,uv,mip).rgb;
   vec3 capture=s>0.?e:w;
   // Distant uncaptured side streets resolve to staggered, lighted
   // cornices and dark mullions instead of a repeated central landmark.
   float key=fract(floor(hit/12.37)*.754877+floor(pos.x*.0133)*.282);
   float roof=14.8+15.*key;
   vec2 tile=fract(vec2(hit/(2.3+.54*key),point.y/(3.97+.43*key)));
   float shade=smoothstep(.0,.06,min(.34-abs(tile.x-.5),.37-abs(tile.y-.5)));
   shade*=smoothstep(.007,.034,min(abs(tile.x-.49),abs(tile.y-.65)));
   vec3 fallback=mix(vec3(.26,.114,.071),vec3(.56,.49,.39),key);
   fallback=mix(fallback,vec3(.027,.044,.064),shade);
   fallback*=mix(.56,1.,step(.104,tile.y))*mix(.55,1.,step(s,0.));
   vec3 sky=mix(vec3(1.31,1.47,1.67),vec3(.135,.355,.855),pow(smoothstep(-.02,.84,ray.y),.42));
   float sun=max(0.,dot(ray,normalize(vec3(-.395,1.18,.84))));
   sky+=vec3(1.,.868,.7)*(.32*pow(sun,8.)+1.6*pow(sun,161.));
   fallback=mix(fallback,sky,smoothstep(roof-.24,roof+.26,point.y));
   vec3 outside=mix(fallback,capture,gaReady*quality);
   float open=1.-smoothstep(-.065,.084,gap);
   vec3 corridor=mix(vec3(.119,.142,.151),sky,smoothstep(3.,21.,point.y+24.*ray.y));
   outside=mix(outside,corridor,quality*open);
   float high=smoothstep(34.7,36.,point.y);
   outside=mix(outside,sky,high);
   outside=mix(outside,vec3(.43,.50,.59),.51*smoothstep(47.,163.,t)*(1.-high));
   vec2 floorHit=pos.xz-ray.xz*pos.y/min(-.001,ray.y);
   float sideX=abs(floorHit.x-gaAvenue(floorHit.x));
   float crossZ=gaCross(floorHit.y);
   float sideZ=abs(floorHit.y-crossZ);
   float concrete=smoothstep(4.31,4.42,sideX)*smoothstep(-3.33,-3.20,sideZ-gaCrossWidth(crossZ));
   vec3 street=mix(vec3(.071,.069,.064),vec3(.213,.196,.17),concrete);
   return mix(street,outside,smoothstep(-.14,.19,point.y));
 }
 `
 const install=sh=>{
   Object.assign(sh.uniforms,{gaEast:east,gaWest:west,gaReady:ready})
   sh.fragmentShader=district+'\n'+sh.fragmentShader
 }
 k.probes={east,west,ready,install}
 const common=`
 varying vec3 gaPos;
 varying float gaDatum;
 uniform sampler2D gaFilm;
 float gaRand(vec2 uv){
   vec3 p=fract(vec3(uv.xyx)*vec3(.1031,.1030,.0973));
   p+=dot(p,p.yzx+33.33);
   return fract((p.x+p.y)*p.z);
 }
 `
 const surfaces=`
   vec3 gaN=inverseTransformDirection(normal,viewMatrix);
   vec3 gaA=abs(gaN);
   vec2 gaST=gaA.y>.74?gaPos.xz:vec2(gaA.x>gaA.z?gaPos.z:gaPos.x,gaPos.y);
   // Every frontage gets its own noise phase; the bond courses still meet
   // across the joins of separately batched trims, lintels and wall panels.
   float gaFace=gaA.y>.74?gaPos.y:(gaA.x>gaA.z?gaPos.x:gaPos.z);
   vec2 gaScroll=gaST+gaFace*vec2(.127,.092);
   vec4 gaF=texture2D(gaFilm,gaScroll*.513)-.5;
   vec4 gaV=texture2D(gaFilm,gaST*vec2(.237,.048)+.21)-.5;
   vec4 gaG=texture2D(gaFilm,gaST*vec2(1.88,.139))-.5;
   vec4 gaM=texture2D(gaFilm,gaScroll*vec2(.059,.084))-.5;
   vec4 gaStreak=texture2D(gaFilm,gaScroll*vec2(7.3,.58))-.5;
   float gaTrack=smoothstep(.15,.54,gaStreak.r+.34*gaF.g+.31*gaG.a);
   float gaWear=smoothstep(.09,.43,gaV.a+.53*gaV.g+.31*gaG.g+.13*gaF.b);
   gaWear*=.71+.48*gaTrack;
   float gaSkirt=1.-smoothstep(.035,.53+.18*gaF.r+.33*gaV.r,gaPos.y);
   float gaLift=0.;
   vec3 gaBase=diffuseColor.rgb;
   float gaTone=gaV.r*.18+gaG.g*.092+gaF.g*.148+gaF.b*.131+gaM.r*.19;
   vec2 gaPix=fwidth(gaST);
   float gaPitch=max(gaPix.x,gaPix.y);
   if(gaKind<.5){
     // Running bond in world metres. Rounded fired arrises, recessed
     // lime bedding and occasional irregular joint erosion.
     vec2 cell=vec2(.2075,.0675);
     vec2 q=gaST+vec2(.0018*gaF.a+.0013*gaF.b,.0012*gaF.g+.001*gaF.b);
     float row=floor(q.y/cell.y);
     q.x+=cell.x*(mod(row,2.)*.5+.043*gaRand(vec2(row,41.)));
     vec2 ij=floor(q/cell);
     float id=gaRand(ij)-.5;
     float ox=gaRand(ij+119.)-.5;
     vec2 edge=(.5-abs(fract(q/cell)-.5))*cell;
     float bd=min(edge.x,edge.y)+.0016*ox;
     float aa=min(.014,max(.0016,.55*(edge.x<edge.y?gaPix.x:gaPix.y)));
     float seen=1.-smoothstep(.014,.05,gaPitch);
     float contrast=1.-smoothstep(.036,.118,gaPitch);
     id*=contrast;
     ox*=contrast;
     float top=smoothstep(.0045-aa,.0055+aa,bd);
     float cap=mix(.81,top,seen);
     // The back of a recessed joint disappears into the side of the
     // next brick when seen at an angle from the adjacent sidewalk.
     vec3 eye=normalize(cameraPosition-vec3(0.,gaDatum,0.)-gaPos);
     vec2 look=gaA.y>.74?eye.xz:vec2(gaA.x>gaA.z?eye.z:eye.x,eye.y);
     vec2 recess=q-look*.0038/max(.23,abs(dot(gaN,eye)));
     vec2 exposed=(.5-abs(fract(recess/cell)-.5))*cell;
     float exposedBed=smoothstep(.002-aa,.005+aa,min(exposed.x,exposed.y));
     float salt=smoothstep(.34,.61,gaM.a+.39*gaF.g+.16*gaF.b);
     vec3 clay=gaBase*(1.+gaTone+id*.53-gaWear*.24)*vec3(1.+.07*ox,1.+.32*ox,1.+.41*ox);
     clay=mix(clay,vec3(.51,.45,.388),salt*.26);
     vec3 lime=mix(vec3(.162,.142,.123),gaBase,.19)*(1.+.62*gaTone);
     lime=mix(lime,clay*.56,seen*exposedBed);
     diffuseColor.rgb=mix(lime,clay,cap)*mix(.79,1.,mix(.86,smoothstep(.001,.01,bd),seen));
     gaLift=.0046*seen*top+.0018*gaF.g+.0012*gaF.b+.0015*gaF.r;
     roughnessFactor+=.13*gaF.r;
   }else if(gaKind<1.5){
     // Fine mottling in the stone, coarser inclusions in concrete.
     float gaPit=smoothstep(.24,.46,gaF.b+.28*gaF.g+.25*gaG.b);
     float gaFossil=smoothstep(.22,.47,gaF.b-.31*gaF.g-.18*gaF.r);
     float gaVein=1.-smoothstep(.018,.072,abs(gaF.r+.4*gaV.r+.53*gaM.g+.065*gaF.g));
     gaVein*=smoothstep(.05,.39,gaF.a+.3*gaV.r);
     diffuseColor.rgb*=1.+gaTone*1.24-.18*gaPit-.22*gaWear-.098*gaVein;
     diffuseColor.rgb+=vec3(.057,.046,.044)*gaFossil;
     gaLift=.0013*gaF.g+.0011*gaF.b+.0012*gaF.r-.0016*gaPit;
     if(gaDetail>.5){
       // Selected coursed ashlar, brownstone and granite bases.
       vec2 slab=gaST/vec2(1.18,.432);
       slab.x+=mod(floor(slab.y),2.)*.5;
       vec2 lip=(.5-abs(fract(slab)-.5))*vec2(1.18,.432);
       float rad=max(.002,.58*(lip.x<lip.y?gaPix.x:gaPix.y));
       float cut=(1.-smoothstep(.005-rad,.008+rad,min(lip.x,lip.y)))*(1.-smoothstep(.02,.112,gaPitch));
       diffuseColor.rgb*=1.+.141*(gaRand(floor(slab))-.5)-.46*cut;
       gaLift-=.006*cut;
     }
     roughnessFactor+=.14*gaF.g;
   }else{
     // Gloss paint over iron. Restrict oxidation staining to narrow
     // runoff streaks to keep the pale columns and pilasters legible.
     float gaRust=smoothstep(.34,.53,gaV.r*.52+gaG.r*.44+gaG.g*.43+gaF.b*.15);
     float gaCrust=gaRust*(.12+.31*gaWear);
     float gaBare=smoothstep(.31,.49,.47*gaF.g+.35*gaF.a+.33*gaV.a+.48*gaG.r+.33*gaF.b);
     gaBare*=.38+gaSkirt*.54;
     vec3 gaOxide=gaDetail>.5?vec3(.048,.155,.112):vec3(.144,.062,.031);
     diffuseColor.rgb=mix(gaBase*(1.+gaTone*.69-.19*gaWear),gaOxide,gaCrust);
     diffuseColor.rgb=mix(diffuseColor.rgb,gaOxide*.47,gaBare);
     roughnessFactor+=.22*gaWear+.15*gaF.g+.19*gaCrust+.25*gaBare;
     gaLift=.00038*gaF.g+.00017*gaF.b+.00043*gaF.r+.00056*gaCrust-.00072*gaBare;
   }
   diffuseColor.rgb*=1.-.37*gaSkirt-.071*gaTrack*gaWear-.07*max(0.,-gaN.y);
   roughnessFactor=clamp(roughnessFactor+.11*gaSkirt,.12,1.);
   vec3 du=dFdx(-vViewPosition),dv=dFdy(-vViewPosition);
   vec3 gaR=cross(dv,normal),gaS=cross(normal,du);
   float gaD=dot(du,gaR);
   vec3 gaB=sign(gaD)*(dFdx(gaLift)*gaR+dFdy(gaLift)*gaS)/max(abs(gaD),1.e-7);
   normal=normalize(normal-gaB*min(1.,.52/max(.001,length(gaB))));
 `
 const enamel=`
   // Blurred environment on varnish, painted ironwork and exposed metal.
   // Use the unperturbed normal to keep distant trim from sparkling.
   vec3 gaVdir=normalize(cameraPosition-vec3(0.,gaDatum,0.)-gaPos);
   vec3 gaGloss=reflect(-gaVdir,gaN);
   float gaFres=pow(1.-min(1.,abs(dot(gaVdir,gaN))),4.);
   vec3 gaEnv=gaReflectDistrict(gaPos,gaGloss,roughnessFactor*5.3+1.45);
   #ifdef CITY_INTERIOR
      gaEnv=nxOutside(gaEnv);
   #endif
   vec3 gaSpec=mix(mix(vec3(.046),diffuseColor.rgb,metalnessFactor),vec3(.94),gaFres);
   outgoingLight+=gaSpec*gaEnv*gaReady*(1.-.77*roughnessFactor)*(.24+.59*metalnessFactor);
 `
 const glazing=`
   // Ray from observer, reflected in the pane and intersected with the
   // opposite frontage. Slight waviness is locked to each sheet of glass.
   vec3 N=inverseTransformDirection(normal,viewMatrix);
   vec3 V=normalize(cameraPosition-vec3(0.,gaDatum,0.)-gaPos);
   bool side=abs(N.x)>abs(N.z);
   vec2 p=vec2(side?-gaPos.z:gaPos.x,gaPos.y);
   vec4 film=texture2D(gaFilm,p*vec2(.57,.301))-.5;
   vec4 wash=texture2D(gaFilm,p*vec2(.159,.073)+.14)-.5;
   vec3 dN=vec3(film.r,film.a,film.r)*.0052+vec3(wash.a,wash.r,wash.a)*.009;
   vec3 R=reflect(-V,normalize(N+dN));
   vec3 outside=gaReflectDistrict(gaPos,R,0.);
   #ifdef CITY_INTERIOR
      outside=nxOutside(outside);
   #endif
   float fres=pow(1.-clamp(abs(dot(N,V)),.0,1.),4.4);
   float dust=smoothstep(.07,.57,film.g*.15+wash.g*.37+wash.r*.47+film.b*.09);
   outside*=vec3(.884,.973,.996)*(.99+film.g*.06);
   float layer=.135+.67*fres;
   if(gaShop>.5){
      diffuseColor.a=clamp(.212+.74*fres+dust*.058,.21,.91);
      outgoingLight=(outside*layer+vec3(.006,.009,.011)+dust*.024)/diffuseColor.a;
   }else{
      float mood=gaRand(floor(vec2(p.x/6.6,gaPos.y/4.2)));
      vec3 inside=mix(vec3(.005,.009,.013),vec3(.049,.039,.026),mood*mood);
      #ifdef CITY_INTERIOR
         inside=nxOutside(inside);
         #if defined(NYC_BASE_TENANCY) && !defined(NYC_LOCAL_TENANCY)
           inside+=nxRecess(nxPane,N,V,.16,fres,fwidth(nxPane.xy))*min(gaTint.r,1.)*step(gaTint.r,1.5);
         #endif
      #endif
      outgoingLight=inside+outside*(layer+.047+.05*wash.a)*gaTint+vec3(.013,.016,.019)*dust;
   }
 `
 const palette={
   redbrick:[0x995748,.83,.016,0],buffbrick:[0xbd9572,.84,.012,0],sootbrick:[0x674139,.87,.01,0],
   limestone:[0xd2bfaa,.76,.01,1],concrete:[0x9f988b,.82,.01,1],sandstone:[0xc69c7d,.8,.01,1],
   iron:[0x565959,.45,.35,2],charcoal:[0x272a2c,.49,.23,2],cream:[0xd9cbb0,.52,.13,2],
   white:[0xe2e0d7,.51,.096,2],copper:[0x5e846f,.57,.39,2],slate:[0x495461,.54,.16,2],
   glass:[0x163144,.21,.17,3],shopglass:[0x133041,.19,.15,3],
   brownbrick:[0x805344,.85,.01,0],whitebrick:[0xd0ccc2,.78,.012,0],graybrick:[0x858485,.82,.012,0],
   yellowbrick:[0xc7a76f,.8,.02,0],brownstone:[0x916454,.8,.018,1,1],
   granite:[0x95928d,.56,.05,1,1],bluestone:[0x676f74,.68,.026,1],
   ashlar:[0xc8bcab,.72,.012,1,1],terracotta:[0xc28362,.59,.042,1],
   plaster:[0xd9cfbd,.81,.01,1],bronze:[0x88603f,.4,.69,2,1],brass:[0xc3924f,.31,.78,2,1],
   steel:[0x919699,.33,.71,2],zinc:[0x93988f,.52,.58,2],patina:[0x548674,.64,.34,2,1],
   smoke:[0x11242f,.25,.12,3],mirror:[0x375068,.09,.6,3]
 }
 k.finish=type=>{
   if(cache.has(type))return cache.get(type)
   const [color,roughness,metalness,kind,detail=0]=palette[type]||palette.concrete
   const shop=type==='shopglass',pane=kind===3
   const m=new T.MeshStandardMaterial({color,roughness,metalness,transparent:shop,depthWrite:!shop})
   m.name='SoHo | '+type
   if(shop)m.userData.noShadow=true
   if(type==='glass')m.userData.nightPanes=true
   if(pane)m.defaultAttributeValues={nxSuite:[0,0,0]}
   m.customProgramCacheKey=()=>pane?(shop?'SoHoStore3':'SoHoGlaze3'):kind===2?'SoHoEnamel2':'SoHoPatina2'
   m.onBeforeCompile=s=>{
     s.uniforms.gaFilm=patina
     const header=pane?'uniform float gaShop;uniform vec3 gaTint;':'uniform float gaKind,gaDetail;'
     if(kind>=2){
       install(s)
       k.night?.emission(s)
     }
     if(pane){
       if(!shop&&k.night){
         k.night.suites(s)
         s.fragmentShader='#define NYC_BASE_TENANCY\n'+s.fragmentShader
       }
       s.uniforms.gaShop={value:shop?1:0}
       s.uniforms.gaTint={value:type==='smoke'?new T.Vector3(.55,.72,.81):type==='mirror'?new T.Vector3(2.35,2.5,2.66):new T.Vector3(1,1,1)}
     }else{
       s.uniforms.gaKind={value:kind}
       s.uniforms.gaDetail={value:type==='copper'?1:detail}
     }
     s.vertexShader='varying float gaDatum;varying vec3 gaPos;\n'+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
       vec4 gaLocal=vec4(transformed,1.);
       #ifdef USE_INSTANCING
         gaLocal=instanceMatrix*gaLocal;
       #endif
       gaPos=(modelMatrix*gaLocal).xyz;
       // Reflection strip height and material wear are authored in
       // local sidewalk space. Only subtract the parent translation.
       gaDatum=modelMatrix[3].y;
       gaPos.y-=gaDatum;`)
     s.fragmentShader=common+header+'\n'+s.fragmentShader
     if(pane)s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',glazing+'\n#include <opaque_fragment>')
     else s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+surfaces)
     if(kind===2)s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',enamel+'\n#include <opaque_fragment>')
   }
   cache.set(type,m)
   return m
 }

 // Eight strips per orientation. Split Greene at the Spring intersection
 // so that its storefronts get extra texels. Rows are padded by a section
 // of street or sky. A single mipmap pass follows each finished atlas.
 const strips=[
   [0,-148,160,0,0,3072,368],
   [0,148,328,0,368,3072,400],
   [-75,-148,328,0,768,3072,224],
   [75,-148,328,0,992,3072,224],
   [-315,-88,88,0,1216,1536,256],
   [-154,-88,88,1536,1216,1536,256],
   [10,-88,88,0,1472,1536,256],
   [135,-88,88,1536,1472,1536,256]
 ]
 // Reuse a single narrow depth attachment. The two retained maps contain
 // only shaded colour. No CPU readback or image files are involved.
 // Static projections exported with sources/reflections.cjs. Reuse them
 // for every daylight start, including when arriving from a remote flight.
 k.applyStreetLight=([a,b])=>{
   function reflection(bitmap,name){
     const tex=new T.Texture(bitmap)
     tex.name='SoHo street elevations '+name;tex.flipY=false
     tex.colorSpace=T.SRGBColorSpace;tex.needsUpdate=true
     return tex
   }
   east.value=reflection(a,'east + south');west.value=reflection(b,'west + north');ready.value=1
 }
 const targets=[]
 k.reflectStreet=async renderer=>{
   const scene=k.scene
   const eco=k.eco||globalThis.matchMedia?.('(pointer:coarse)').matches
   const wide=Math.min(eco?1024:1920,renderer.capabilities.maxTextureSize)
   const unit=v=>Math.round(v*wide/3072),tall=unit(1728)
   const temp=new T.WebGLRenderTarget(wide,unit(400)+1,{generateMipmaps:false,minFilter:T.LinearFilter})
   const copyScene=new T.Scene(),copyCamera=new T.OrthographicCamera(-1,1,1,-1,0,1)
   const portion=new T.Vector2()
   const blit=new T.ShaderMaterial({
     depthWrite:false,depthTest:false,toneMapped:false,
     uniforms:{imageStrip:{value:temp.texture},portion:{value:portion}},
     vertexShader:'varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}',
     fragmentShader:'varying vec2 st;uniform vec2 portion;uniform sampler2D imageStrip;void main(){gl_FragColor=texture2D(imageStrip,st*portion);}'
   })
   const quad=new T.Mesh(new T.PlaneGeometry(2,2),blit)
   quad.frustumCulled=false;copyScene.add(quad)
   ready.value=0;east.value=west.value=null
   const background=new T.Color(.836,.938,1.)
   try{
     for(let i=0;i<2;i++){
       const dir=i===0?1:-1
       const target=targets[i]||(targets[i]=new T.WebGLRenderTarget(wide,tall,{
         depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter
       }))
       target.setSize(wide,tall)
       target.texture.name='SoHo street elevations '+(dir>0?'east + south':'west + north')
       target.scissorTest=true
       for(let j=0;j<strips.length;j++){
         const [axis,lo,hi,x,y,width,h]=strips[j]
         const mid=(lo+hi)/2,r=(hi-lo)/2
         const cam=new T.OrthographicCamera(-r,r,18,-18,.05,10)
         if(j<4){
           cam.position.set(axis+dir*5.42,18+(k.sohoGrade||0),-mid)
           cam.lookAt(axis+dir*12,18,-mid)
         }else{
           cam.position.set(mid,18+(k.sohoGrade||0),axis+dir*(axis===10?7.7:6.7))
           cam.lookAt(mid,18,axis+dir*14)
         }
         const drawW=unit(x+width)-unit(x),drawH=unit(y+h)-unit(y)
         const old=renderer.getRenderTarget(),auto=renderer.shadowMap.autoUpdate,bg=scene.background
         try{
           scene.background=background
           renderer.shadowMap.autoUpdate=false
           temp.viewport.set(0,0,drawW,drawH)
           renderer.setRenderTarget(temp)
           renderer.render(scene,cam)
           target.viewport.set(unit(x),unit(y),drawW,drawH)
           target.scissor.copy(target.viewport)
           portion.set(drawW/temp.width,drawH/temp.height)
           renderer.setRenderTarget(target)
           target.texture.generateMipmaps=j===strips.length-1
           renderer.render(copyScene,copyCamera)
         }finally{renderer.setRenderTarget(old);renderer.shadowMap.autoUpdate=auto;scene.background=bg}
         if(j%2===1)await new Promise(done=>setTimeout(done,0))
       }
     }
     east.value=targets[0].texture;west.value=targets[1].texture;ready.value=1
     return targets
   }finally{
     temp.dispose();blit.dispose();quad.geometry.dispose()
   }
 }
}
// Shared photography for printed menu boards and the furthest interior
// wall. Decode each sheet once. Stamp it into existing pages without a
// sampler, mesh or draw call. Rows use top-left canvas coordinates:
// [tile, x, y, width, height, optional opacity, optional stretch].
// If a page is staged away before decode it must not be retained here.
;(()=>{
 const bank=new Map()
 function strip(k,name,file,cellHeight,margin){
   if(!k.shared||typeof Image==='undefined')return
   if(k.shared[name])return k.shared[name]
   let state=bank.get(file)
   if(!state){
     const img=new Image()
     state={img,ready:false,failed:false,queued:new Set()}
     bank.set(file,state)
     img.decoding='async'
     state.loaded=new Promise(resolve=>{
       function finish(ok){
         state.ready=ok;state.failed=!ok
         if(ok)for(const stamp of state.queued)stamp()
         state.queued.clear()
         resolve(ok)
       }
       img.onload=async()=>{
         try{if(img.decode)await img.decode()}catch{finish(false);return}
         finish(img.naturalWidth===1536&&img.naturalHeight===1024)
       }
       img.onerror=()=>finish(false)
       img.src=file
     })
   }
   const {img,queued}=state
   const api={get ready(){return state.ready},get failed(){return state.failed},loaded:state.loaded,print,uv,lightbox}
   function print(map,rows){
     if(state.failed||!map?.image?.width||!rows.length)return
     const place=()=>{
       const canvas=map.image
       if(!canvas?.width||!canvas.height)return
       const c=canvas.getContext('2d')
       c.save()
       c.setTransform(1,0,0,1,0,0)
       for(const [n,x,y,w,h,alpha=1,stretch=false]of rows){
         if(n<0||n>=3*1024/cellHeight||w<=0||h<=0)continue
         const a=512-margin*2,b=cellHeight-margin*2
         const W=stretch?a:Math.min(a,b*w/h),H=stretch?b:Math.min(b,a*h/w)
         c.globalAlpha=alpha
         c.drawImage(img,512*(n%3)+(512-W)*.5,cellHeight*Math.floor(n/3)+(cellHeight-H)*.5,W,H,x,y,w,h)
       }
       c.restore()
       map.needsUpdate=true
     }
     if(state.ready)place()
     else{
       queued.add(place)
       k.onStageCancel?.(()=>queued.delete(place))
     }
   }
   // A dedicated backlit sheet is optional. Rectangular displays can
   // share the decoded image and one GPU texture across districts.
   function uv(n,aspect=1){
     const w=512-2*margin,h=cellHeight-2*margin
     const W=Math.min(w,h*aspect)*.5,H=Math.min(h,w/aspect)*.5
     const u=(n%3+.5)*512,v=1024-(Math.floor(n/3)+.5)*cellHeight
     return [(u-W)/1536,(v-H)/1024,(u+W)/1536,(v+H)/1024]
   }
   let mat
   function lightbox(){
     if(mat)return mat
     const T=k.T,placeholder=document.createElement('canvas')
     placeholder.width=placeholder.height=2
     const c=placeholder.getContext('2d')
     c.fillStyle='#535351';c.fillRect(0,0,2,2)
     const map=new T.Texture(placeholder)
     map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;map.name=file;map.needsUpdate=true
     mat=new T.MeshStandardMaterial({color:0xf9f6ee,map,emissive:0xfffaf3,emissiveMap:map,
       emissiveIntensity:.52,roughness:.59,side:T.DoubleSide})
     mat.userData.noShadow=true
     function present(){map.image=img;map.needsUpdate=true}
     if(state.ready)present()
     else if(!state.failed)queued.add(present)
     return mat
   }
   return k.shared[name]=api
 }
 // Mountains, puffer, sunglasses, purse, suit, dress.
 window.CityFashionStrip=k=>strip(k,'fashionStrip','data/boutique.webp',512,10)
 // Latte, croissant, tacos, bagel, salad and orange juice.
 window.CityCafeStrip=k=>strip(k,'cafeStrip','data/cafe-counter.webp',512,7)
 // Coffee, bakery, pizza, bistro, sushi, bar, market, pharmacy, apparel,
 // sandwich shop, lobby and florist. Indices match CityShopDepth rooms.
 window.CityRetailWalls=k=>strip(k,'retailWalls','data/retail-walls.webp',256,4)
 // Cut flower types 0-2, fern 3, privet 4, trailing ivy 5. For local
 // lettering sheets use print() as above. Direct patches and spray()
 // share one material even across separately constructed landmarks.
 window.CityBotanicals=function(k){
   if(!k?.shared||!k.T)return
   if(k.shared.bunches)return k.shared.bunches
   const T=k.T,file='data/market-leaves.webp',art=strip(k,'marketLeaves',file,512,4)
   const ready=art?.loaded??Promise.resolve(false)
   let mat,geo
   const uv=n=>[(512*(n%3)+4)/1536,(512*(1-Math.floor(n/3))+4)/1024,(512*(n%3)+508)/1536,(512*(1-Math.floor(n/3))+508)/1024]
   function material(){
     if(mat)return mat
     const map=new T.Texture()
     map.name=file
     map.colorSpace=T.SRGBColorSpace
     map.anisotropy=k.eco?2:4
     mat=new T.MeshStandardMaterial({
       vertexColors:true,side:T.DoubleSide,alphaTest:.409,roughness:.831,
       map,emissiveMap:map,emissive:0xf8fff5,emissiveIntensity:.129
     })
     mat.name='Florist / cut flowers and foliage'
     mat.userData.noShadow=true
     if(art){
       const present=()=>{map.image=bank.get(file).img;map.needsUpdate=true}
       if(art.ready)present()
       else if(!art.failed)bank.get(file).queued.add(present)
     }
     return mat
   }
   // Caller supplies the base for upright stems or the rail height for
   // trailing leaves. Sprays use shallow bent strips instead of camera-
   // facing billboards. Normals on the upper edges receive skylight.
   const paint=new T.Color(),translate=new T.Matrix4()
   function spray(n,x,y,z,w,h,yaw=0,sheets=2,tint=0xffffff){
     if(!geo){
       geo=new T.BufferGeometry()
       for(let a of ['position','normal','color','uv']){
         const size=a==='uv'?2:3
         geo.setAttribute(a,new T.BufferAttribute(new Float32Array(size*6),size))
       }
       geo.setIndex([0,1,4,0,4,3,1,2,5,1,5,4])
     }
     const [u,v,U,V]=uv(n)
     const {position:p,normal:N,uv:t,color:c}=geo.attributes
     translate.makeTranslation(x,y,z)
     paint.set(tint)
     for(let j=0;j<sheets;j++){
       const a=yaw+Math.PI*j/sheets,S=Math.sin(a),C=Math.cos(a)
       const spread=j?.921:1,drop=h*(j?.898:1),delta=w*.067*(j%2?-1:1)
       for(let i=0;i<6;i++){
         const top=i>2,f=i%3-1,blade=w*.5*spread*f,depth=(top===(n===5) ? .54 : 1)*Math.abs(f)*delta
         const up=n===5 ? (top?.83:.538) : (top?1:.622)
         p.setXYZ(i,blade*C+depth*S,((top?1:0)-(n===5?1:0))*drop,depth*C-blade*S)
         N.setXYZ(i,.737*S+f*C*.233,.629,.737*C-f*S*.233)
         t.setXY(i,(u+U+(j%2?-f:f)*(U-u))*.5,top?V:v)
         c.setXYZ(i,paint.r*up,paint.g*up,paint.b*up)
       }
       k.add(geo,material(),translate)
     }
   }
   return k.shared.bunches={get material(){return material()},uv,spray,loaded:ready,
     get ready(){return !!art?.ready},print:(map,rows)=>art?.print(map,rows)}
 }
})()

// A 2.03 m square of varnished oak. Uniforms are shared across sites and
// acquired only by a material that reaches a live renderer. The scan runs
// along U. Keep a painted fallback until the image has been decoded.
window.CityParquet=function(k){
 if(!k?.shared||!k.T?.TextureLoader||typeof Image==='undefined')return
 if(k.shared.woodFloor)return k.shared.woodFloor
 const {T}=k,s={oakColor:{value:null},oakNormal:{value:null},oakReady:{value:new T.Vector2()}}
 function load(slot,part,channel){
   return new Promise(done=>{
     const t=new T.TextureLoader().load('data/parquet-'+part+'.webp',tex=>{
       if(tex.image.width!==1024||tex.image.height!==1024){tex.dispose();done(false);return}
       slot.value=tex
       s.oakReady.value[channel]=1
       done(true)
     },undefined,()=>done(false))
     t.colorSpace=channel==='x'?T.SRGBColorSpace:T.NoColorSpace
     t.wrapS=t.wrapT=T.RepeatWrapping
     t.name='Manhattan / old oak '+part
     t.anisotropy=k.eco?2:6
   })
 }
 const loaded=Promise.all([load(s.oakColor,'diff','x'),...(k.eco?[]:[load(s.oakNormal,'nor_gl','y')])])
 return k.shared.woodFloor={uniforms:s,loaded}
}

