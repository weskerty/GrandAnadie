// Across the rivers. Shallow terrain, labeled landmark profiles, and a
// distant façade shader. One draw per visible cluster, no shadow passes.
;window.CityHorizon=function CityHorizon(k,data){
 const {scene,T}=k,{land,indices,buildings,trees}=data
 const root=new T.Group(),materials=[],geos=[],cells=new Map()
 root.name='Brooklyn · Queens · Bronx · Richmond · Hudson County · Bergen County'
 const uniforms={
  uSun:{value:new T.Vector3(-.48,.92,.86).normalize()},uLight:{value:new T.Color(1,1,1)},
  uAir:{value:new T.Color(0xb3cbe0)},uMist:{value:.00045},uWeatherVeil:{value:0}
 }
 // Baked occupancy for the two waterfront bands. Atlas texels are 8 m
 // across and derived from the same footprint rings as the survey walls.
 // The land material samples it to shade streets, parks and roofs without
 // adding casters to Manhattan's live shadow maps.
 const textureSide=512,atlas=new Uint8Array(2*textureSide**2)
 const cast=(x,z,h)=>{
   let col=(x+(x<0?5016:-976))*.125|0,row=(z+(x<0?1704:6112))*.125|0
   if(col<0||row<0||col>=512||row>=512)return
   let i=(row+(x<0?0:512))*512+col
   atlas[i]=Math.max(atlas[i],Math.min(255,h))
 }
 const coverage=new T.DataTexture(atlas,512,1024,T.RedFormat)
 coverage.minFilter=coverage.magFilter=T.LinearFilter
 coverage.generateMipmaps=false;coverage.needsUpdate=true
 uniforms.uCoverage={value:coverage}
 // A tiny periodic leaf/stone density field. Mipmapping keeps the
 // texture coherent over the large depth span of an aerial view.
 const grainSize=128,pixels=new Uint8Array(grainSize*grainSize)
 let seed=373
 function rnd(){return (seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296}
 for(let i=0;i<pixels.length;i++)pixels[i]=Math.floor(rnd()*256)
 const green=new T.DataTexture(pixels,grainSize,grainSize,T.RedFormat)
 green.name='Horizon · plant and ground density'
 green.generateMipmaps=true
 green.wrapS=green.wrapT=T.RepeatWrapping
 green.minFilter=T.LinearMipmapLinearFilter;green.magFilter=T.LinearFilter
 green.needsUpdate=true
 uniforms.uGreen={value:green}
 // Use a longer sightline over water than over a street canyon. Fade
 // distant bands back to the same fog colour to hide the finite horizon.
 const airPath=`
 uniform vec3 uLight;
 uniform float uWeatherVeil;
 float veil(vec3 ray){
   float d=length(ray);
   float slope=ray.y/max(d,.01);
   float factor=mix(.524,.887,smoothstep(1580.,5040.,d));
   // In rain the waterline no longer has a longer sightline. Match the
   // projected camera depth used by FogExp2 on the bridge and near shore.
   float clearPath=d*factor*mix(1.,.90,smoothstep(.004,.063,slope));
   float a=mix(clearPath,abs((mat3(viewMatrix)*ray).z),uWeatherVeil)*uMist;
   float haze=1.-exp(-a*a);
   return mix(haze,1.,smoothstep(4990.,6740.,d));
 }
 `
 // The sky and this custom distant shader share a linear air colour in
 // both render modes. Built-in materials receive an output-space match.
 const airMix=`
   gl_FragColor.rgb=mix(gl_FragColor.rgb,uAir,veil(ray));
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
 `
 const groundField=`
 uniform sampler2D uCoverage,uGreen;
 vec2 parcel(vec2 p){
   vec2 a=(p+(p.x<0.?vec2(5016.,1704.):vec2(-976.,6112.)))/4096.;
   return a;
 }
 float above(vec2 u,float level){
   float h=texture2D(uCoverage,u).r*255.;
   return smoothstep(level-6.,level+8.,h);
 }
 float occlusion(vec3 site,vec3 sun){
   vec2 uv=parcel(site.xz);
   if(any(lessThan(uv,vec2(.012)))||any(greaterThan(uv,vec2(.988))))return 1.;
   uv.y=(uv.y+step(0.,site.x))*.5;
   vec2 slope=sun.xz/max(.18,sun.y)/vec2(4096.,8192.);
   float h=site.y+1.;
   float dark=above(uv+8.*slope,h+8.);
   dark=max(dark,.93*above(uv+21.*slope,h+21.));
   dark=max(dark,.85*above(uv+42.*slope,h+42.));
   dark=max(dark,.78*above(uv+73.*slope,h+73.));
   dark=max(dark,.73*above(uv+114.*slope,h+114.));
   return 1.-dark*.65;
 }
 `
 // Ferry cabins and bridge decks get close enough to resolve the sash.
 // When the bay is under four pixels, retain the integrated emission
 // alone. Keep the shader independent of Manhattan's interior textures.
 const harborPane=`
 #ifdef CITY_INTERIOR
 vec3 harborRoom(vec3 light,vec2 cell,vec2 delta,vec2 size,float seed,bool glass){
   float detail=1.-smoothstep(.071,.274,max(delta.x,delta.y));
   if(detail<=0.||max(light.r,light.b)<=.0)return light;
   vec2 p=(fract(cell)-.5)/size,aa=max(.58*delta/size,vec2(.0008));
   vec3 fitting=nxChoice(vec3(floor(cell),floor(seed+.5)+396.));
   float head=mix(.014,.846,fitting.z);
   float shade=smoothstep(head-aa.y,head+aa.y,p.y);
   float jamb=abs(p.x)+.049*abs(p.y);
   float drape=smoothstep(.262+.24*fitting.x-aa.x,.262+.24*fitting.x+aa.x,jamb);
   float bar=1.-smoothstep(.019-aa.x,.019+aa.x,abs(p.x));
   float rail=1.-smoothstep(.017-aa.y,.017+aa.y,abs(p.y-(glass?.226:.033)));
   float frame=max(rail,bar*(glass?step(.25,fitting.y):step(.539,fitting.x)));
   vec2 lamp=abs(p-vec2(.437*(fitting.y-.5),.189)) - vec2(.174,.036);
   vec2 edge=1.-smoothstep(-aa,aa,lamp);
   float beam=edge.x*edge.y*step(.55,fitting.x);
   float wall=1.26+.67*p.y-.533*dot(p,p)+1.485*beam;
   wall*=1.-.52*shade;
   wall*=1.-.467*drape;
   wall*=1.-.829*frame;
   return light*mix(1.,wall,detail);
 }
 #endif
 `
 function shader(name,mode){
  const m=new T.ShaderMaterial({
   name,uniforms,defines:{[mode]:1,TERRAIN_DEPTH:1},side:mode==='BANK'?T.DoubleSide:T.FrontSide,
   vertexShader:`
    #include <common>
    #include <logdepthbuf_pars_vertex>
    #ifdef BANK
      attribute float bank;
    #else
      // packed integer metres and orientation (degrees)
      attribute vec4 origin;
      attribute vec4 profile;
    #endif
    uniform vec3 uSun;
    varying vec4 shape;
    varying vec3 paint;
    varying vec3 ray;
    #ifdef TOWER
      flat varying vec2 towerSeed;
    #endif
    float toss(vec2 p){
      vec3 v=fract(vec3(p.xyx)*vec3(.0131,.0167,.0097));
      v+=dot(v,v.yzx+33.33);return fract((v.x+v.y)*v.z);
    }
    void main(){
     vec3 p=position;
     #ifdef BANK
      float n=toss(position.xz);
      paint=(bank<.5?vec3(.089,.082,.07):bank<1.5?vec3(.038,.036,.032):
        mix(vec3(.052,.069,.046),vec3(.11,.091,.069),n))*(.78+n*.44);
      shape=vec4(0.);
     #else
      float seed=toss(origin.xz);
      #ifdef GROVE
       // The clumps pivot about their trunks. Dense, overlapping canopies
       // have different silhouettes and lighter sunlit edges.
       vec2 view=cameraPosition.xz-origin.xz;
       vec2 right=normalize(vec2(view.y,-view.x)+vec2(.0001));
       float below=profile.z>.5?1.25:3.;
       p=vec3(right.x*position.x*profile.x,(position.y+.5)*(profile.y+below)-below,right.y*position.x*profile.x)+origin.xyz;
       paint=mix(vec3(.017,.032,.015),vec3(.082,.105,.043),seed);
       shape=vec4(uv,seed,profile.z);
      #else
       towerSeed=vec2(seed,dot(normal.xz,vec2(149.,319.)));
       float a=radians(profile.w),c=cos(a),s=sin(a);
       mat2 turn=mat2(c,-s,s,c);
       p=position*profile.xyz;
       p.y+=profile.y*.5;
       p.xz=turn*p.xz;
       p+=origin.xyz;
       vec3 N=normal;N.xz=turn*N.xz;
       float sun=max(0.,dot(N,uSun));
       float typ=origin.w;
       vec3 color=vec3(.219,.109,.078);
       if(typ>.5)color=vec3(.293,.225,.171);
       if(typ>1.5)color=vec3(.364,.332,.283);
       if(typ>2.5)color=vec3(.265,.255,.237);
       if(typ>3.5)color=vec3(.117,.205,.25);
       if(typ>4.5)color=vec3(.054,.104,.14);
       if(typ>5.5)color=vec3(.24,.313,.35);
       if(typ>6.5)color=vec3(.08,.064,.055);
       // Recover wall coordinates on vertical faces independent of rotation.
       float w=mix(profile.x,profile.z,abs(normal.x));
       paint=color*(.72+.54*seed)*(vec3(.43,.49,.59)+sun*vec3(.92,.852,.73));
       shape=vec4(w*uv.x,(position.y+.5)*profile.y,seed,abs(N.y)>.5?-1.:typ);
       if(shape.w<0.){
          shape.xy=uv*profile.xz;
          paint=mix(vec3(.066,.068,.068),vec3(.292,.284,.269),seed*seed);
        }
       if(typ>3.5&&typ<6.5&&shape.w>=0.){
        vec3 r=reflect(normalize(p-cameraPosition),N);
        float glint=pow(max(0.,dot(r,uSun)),54.);
        paint+=vec3(.16,.21,.26)*max(0.,r.y*2.+.19)+glint*vec3(.55,.48,.4);
        paint+=pow(1.-min(1.,abs(dot(r,N))),3.)*vec3(.14,.16,.18);
       }
      #endif
     #endif
     ray=p-cameraPosition;
     gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
     #include <logdepthbuf_vertex>
    }`,
   fragmentShader:`
    #include <common>
    #include <logdepthbuf_pars_fragment>
    varying vec4 shape;
    varying vec3 paint;
    varying vec3 ray;
    #ifdef TOWER
      flat varying vec2 towerSeed;
      ${harborPane}
    #endif
    uniform vec3 uSun;
    ${groundField}
    uniform float uMist;
    ${airPath}
    uniform vec3 uAir;
    float hash(vec2 v){vec3 q=fract(v.xyx*vec3(.1151,.1327,.0973));q+=dot(q,q.zxy+32.19);return fract((q.x+q.y)*q.z);}
    float panes(float p,float width){
     float d=fwidth(p),fade=smoothstep(.3,1.1,d);
     return mix(1.-smoothstep(width-.5*d-.001,width+.5*d+.001,abs(fract(p)-.5)),2.*width,fade);
    }
    void main(){
     #include <logdepthbuf_fragment>
     vec3 color=paint,emission=vec3(0.);
     #ifdef BANK
      vec3 p=ray+cameraPosition;
      float px=max(.28,length(fwidth(p.xz)));
      float fade=smoothstep(3.5,18.,px);
      if(p.y<.97){
         float seam=mix(hash(floor(p.xz*.375)),.5,smoothstep(.8,3.7,px));
         color=vec3(.067,.083,.076)*(.71+.57*seam)*smoothstep(-.57,1.3,p.y);
      }else{
         bool nj=p.x< -3470.||(p.x<0.&&p.z> -10100.);
         bool bronx=!nj&&p.z< -10250.;
         bool brook=!nj&&p.z>560.;
         vec2 origin=nj?vec2(-2674.,-84.):vec2(1688.,-4159.);
         vec2 q=p.xz-origin;
         float industrial=step(-3540.,p.z)*step(p.z,-1170.)*step(2390.,p.x);
         // Local block rhythm follows approximate street bearings. Shift
         // the spacing at major cross streets instead of a uniform grid.
         float a=nj?(p.z>300.?.431:p.z> -2090.?.349:.113):brook?(p.z>3630.?.395:.213):bronx?
                 (p.z< -13550.?.14:-.139):p.z< -4800.?.01:p.z< -1950.?.323:-.188;
         float c=cos(a),s=sin(a);
         q=mat2(c,s,-s,c)*q;
         vec2 size=nj?vec2(159.,86.):brook?vec2(198.,77.):bronx?vec2(135.,91.):vec2(186.,85.);
         size+=vec2(11.,46.)*industrial;
         q.x+=floor(q.y/(4.*size.y))*size.x*.362;
         vec2 coord=q/size;
         float n=hash(floor(coord));
         vec2 lane=abs(fract(coord+.5)-.5)*size;
         float curb=min(lane.x,lane.y);
         float pixel=min(12.,px);
         float paving=1.-smoothstep(7.9-pixel,7.9+pixel,curb);
         float road=1.-smoothstep(5.1-pixel,5.1+pixel,curb);
         // Looking across the river, one pixel of ground can span an
         // entire block. Integrate the grid into a local area average
         // before its edges turn into false parallel lines at infinity.
         float wide=smoothstep(9.,57.,px);
         vec2 paved=15.8/size,lanes=10.2/size;
         paving=mix(paving,paved.x+paved.y-paved.x*paved.y,wide);
         road=mix(road,lanes.x+lanes.y-lanes.x*lanes.y,wide);
         vec2 f=fract(coord)*size;
         float blocks=hash(floor(q/vec2(73.,49.)));
         float low=texture2D(uGreen,p.xz*.000881).r;
         float crowns=texture2D(uGreen,p.xz*.00381).r;
         float grain=texture2D(uGreen,p.xz*.0188).r;
         float green=low*.47+crowns*.37+grain*.16;
         float woodland=(nj?1.-smoothstep(-3170.,-2800.,p.z):0.);
         vec3 terrain=cross(dFdx(p),dFdy(p));
         float steep=smoothstep(.081,.324,1.-abs(terrain.y)/max(.0000001,length(terrain)));
         float ridge=nj?clamp(woodland*1.13*steep+woodland*smoothstep(8.,78.,p.y)*.314,0.,1.):0.;
         if(nj&&p.z< -14700.&&p.x> -6860.)ridge=max(ridge,(1.-smoothstep(-15200.,-14700.,p.z))*.94);
         if(!nj&&bronx&&p.z< -16500.)ridge=max(ridge,(1.-smoothstep(-18400.,-16500.,p.z))*.55);
         float shore=0.;
         if(nj&&p.z>2850.)shore=1.-smoothstep(2900.,3600.,-p.x);
         // Keep the industrial piers distinct from the wooded ridges.
         if(p.z>6800.&&p.x<0.){
           float port=step(7800.,p.z)*step(p.z,11280.)*step(p.x,-1190.-max(0.,p.z-9270.)*.45);
           shore*=1.-port;
           if(p.z>10400.)shore*=1.-smoothstep(1.,20.,p.y)*.81;
           industrial=max(industrial,port);
         }
         if(brook&&p.z<2800.)shore=1.-smoothstep(1684.,1815.,p.x-.145*(p.z-2100.));
         if(!nj&&p.z< -3430.&&p.z> -4805.)shore=1.-smoothstep(-45.,74.,q.x);
         float garden=max(max(shore,ridge),smoothstep(.48,.729,green)*(.82-.4*industrial));
         vec3 park=mix(vec3(.021,.049,.035),vec3(.093,.139,.051),smoothstep(.24,.78,green));
         park*=.66+.61*grain+.14*crowns;
         // Basalt faces: rock ledges through dense deciduous canopy.
         vec3 crag=mix(vec3(.064,.058,.05),vec3(.168,.131,.105),grain);
         float rock=steep*smoothstep(.48,.774,low*.41+grain*.59);
         park=mix(park,crag,rock*.84);
         float parcel=hash(floor(q/vec2(10.+12.*industrial,28.)));
         parcel=mix(parcel,.472,fade);
         float band=abs(f.y-.5*size.y);
         float court=(1.-smoothstep(3.-pixel,8.+pixel,band))*(1.-industrial);
         // Low roofs not represented in the tower survey. A dithered
         // mix of sidelit roof strips, backyards and shaded alleys
         // breaks up the large empty blocks behind the riverfront.
         float pitch=9.+12.*industrial;
         float alley=abs(fract(q.x/pitch+.5)-.5)*pitch;
         float roof=step(.21,parcel)*(1.-court);
         float pool=(1.-smoothstep(.51-pixel,1.72+pixel,alley))*(1.-fade);
         float light=1.-smoothstep(9.-pixel,12.+pixel,curb);
         float shade=1.-smoothstep(12.-pixel,16.+pixel,curb);
         float footing=(shade-light)*roof;
         float mass=1.+roof*(.218-.521*pool)-.317*footing;
         vec3 yard=mix(vec3(.09,.082,.071),vec3(.254,.241,.209),parcel*parcel);
         yard*=(.76+.176*blocks+.24*n)*mass;
         yard=mix(yard,park,court*.82);
         color=mix(yard,park,garden);
         float street=1.-.93*max(shore,ridge);
         color=mix(color,vec3(.176,.173,.158),paving*street*.83);
         color=mix(color,vec3(.052,.058,.061),road*street*.93);
         color*=.79+.22*grain+.19*low;
         color*=occlusion(p,uSun);
         #ifdef CITY_INTERIOR
           if(nxRetail.y>.0){
             // Continue the lower, amber street network on the far bank.
             // Widen individual pools as their projected area shrinks.
             float run=lane.x<lane.y?q.y:q.x;
             vec2 toPost=vec2(curb-4.75,31.25*(fract(run/31.25)-.5));
             float d2=dot(toPost,toPost);
             float lamp=2.82/(12.+d2+pixel*pixel*.61);
             float pool=(lamp+.024*road)*(1.-smoothstep(8.,20.,curb));
             pool=mix(pool,.00973*road+.0049,wide);
             float localLight=mix(blocks,.5,smoothstep(16.,85.,px));
             vec3 sodium=mix(vec3(1.,.535,.187),vec3(.872,.872,.804),low);
             emission=nxRetail.y*pool*sodium*street*(.47+.43*localLight+.19*low);
           }
         #endif
      }
     #endif

     #ifdef GROVE
      float x=shape.x*2.-1.,y=shape.y;
      vec2 q=vec2(x*1.07,.79*y)+shape.z*4.;
      float n=texture2D(uGreen,q*.0831).r;
      float b=texture2D(uGreen,q*.298).r;
      float crown=.827-.248*x*x+.051*sin(x*7.+shape.z*9.);
      float rim=1.-x*x-.376*pow(max(0.,2.*y-1.),2.);
      if(shape.w>.5){
        float crownY=(y-.683-.04*sin(shape.z*14.))/.289;
        float r=1.-x*x*1.24-crownY*crownY;
        float fine=texture2D(uGreen,q*.963).r;
        float edge=r+.491*(n-.5)+.501*(b-.5)+.661*(fine-.5);
        if(edge<.03){
          if(y>.63||abs(x+.097*(y-.326))>.035-.014*y)discard;
          color=vec3(.052,.038,.023);
        }else{
          float lit=(.686+.378*crownY-.183*x+.27*r);
          color*=lit*(.182+.719*n+.678*b+.527*fine);
        }
      }else{
        float lower=max(0.,1.-y*1.98);
        if(rim-.793*lower*lower+.212*n+.099*b<.264||y>crown+.264*(n-.5)+.156*(b-.5))discard;
        color*=(.298+.837*y)*(.376+.816*n+.616*b);
      }
     #endif
     #ifdef TOWER
      if(shape.w>=0.){
       // The point hash can return an exact half-integer after scaling.
       // Interpolating that value would toggle two different sets of
       // windows pixel by pixel. Keep the per-lot choice flat.
       float seed=towerSeed.x;
       bool glass=shape.w>3.5&&shape.w<6.5;
       vec2 cell=shape.xy/vec2(glass?1.78:2.5+.75*seed,3.+.57*seed);
       float horizontal=panes(cell.y,glass?.386:.274);
       float vertical=panes(cell.x,glass?.436:.254);
       float interior=hash(floor(cell)+seed);
       float aa=smoothstep(.12,.8,max(fwidth(cell.x),fwidth(cell.y)));
       interior=mix(interior,.45,aa);
       vec3 windowTint=glass?paint*(.56+interior*.48):vec3(.02,.029,.035)+.10*paint+interior*.033;
       color=mix(paint,windowTint,vertical*horizontal);
       // Continuous grouping remains perceptible beyond the point
       // where individual windows are subpixel.
       float row=panes(cell.y*.182,.431);
       float stack=panes(cell.x*.177,.429);
       if(glass){
         float fascia=1.-panes(cell.y*.237,.451);
         vec3 pearl=vec3(.373,.42,.439);
         color=mix(color,pearl,(1.-stack)*(.139+.36*seed));
         color*=.844+.222*row+.123*fascia;
       }else{
         float rhythmic=(1.-panes(cell.x*.224,.407));
         color*=.787+.237*stack+.134*rhythmic;
       }
       float rib=panes(cell.x*(glass?.146:.25),.460);
       color*=.88+.12*rib;
       if(glass){
        float strip=panes(cell.y*.205,.46);
        color*=1.04-.14*(1.-strip);
        color+=vec3(.051,.065,.074)*smoothstep(.002,.073,normalize(ray).y);
       }else{
        float cap=panes(cell.y*.26,.455);
        color*=.81+.19*cap;
       }
       color*=.51+.49*smoothstep(.0,23.,shape.y);
       #ifdef CITY_INTERIOR
         vec2 windowDelta=fwidth(cell);
         vec2 rooms=cell+vec2(towerSeed.y,.0);
         vec3 glow=nxTenancy(rooms,seed*1024.,glass?.62:.064,windowDelta);
         glow=harborRoom(glow,rooms,windowDelta,glass?vec2(.872,.772):vec2(.508,.548),seed*1024.,glass);
         float district=.268+.218*stack+.137*row;
         emission=glow*vertical*horizontal*district*(glass?.614:.794);
       #endif
      }else{
       vec2 roof=shape.xy, tile=roof/vec2(8.7,9.83);
       vec2 fw=fwidth(tile);
       float crisp=1.-smoothstep(.423,1.44,max(fw.x,fw.y));
       float id=hash(floor(tile)+shape.z);
       float vent=panes(tile.x,.159)*panes(tile.y,.122)*step(.79,id);
       float seam=panes(tile.x,.478)*panes(tile.y,.469);
       float units=panes(tile.x-.153,.209)*panes(tile.y+.212,.199)*step(.81,id);
       color*=.87+.14*seam;
       color*=1.-.54*units*crisp;
       color+=vec3(.235,.229,.205)*vent*crisp;
      }
     #endif
     // Slightly cleaner air above the waterline, retaining distant peaks.
     gl_FragColor=vec4(color*uLight+emission,1.);
     ${airMix}
    }`
  })
  if(mode!=='GROVE')k.night?.emission(m)
  materials.push(m);return m
 }
 function add(g,m,name){
   geos.push(g)
   const mesh=new T.Mesh(g,m)
   mesh.name=name;mesh.renderOrder=387
   root.add(mesh)
 }
 // Optional compact survey replacement. Its masks are tied to the original
 // array order so an updated horizon can never remove unrelated buildings.
 const profiles=[]
 function waterfront(encoded){
   const bytes=Uint8Array.from(atob(encoded),c=>c.charCodeAt(0)),dv=new DataView(bytes.buffer)
   let offset=0
   const u8=()=>dv.getUint8(offset++)
   const s16=()=>{offset+=2;return dv.getInt16(offset-2,true)}
   const u16=()=>{offset+=2;return dv.getUint16(offset-2,true)}
   const u32=()=>{offset+=4;return dv.getUint32(offset-4,true)}
   let signature=0x811c9dc5
   for(const row of [buildings,trees])for(const value of row)signature=Math.imul(signature^value,16777619)>>>0
   if(u32()!==0x31574648||u32()!==signature)throw Error('Horizon source mismatch')
   const count=u16()
   function mask(){const n=u16(),p=offset;offset+=n;return bytes.subarray(p,p+n)}
   const lots=mask(),plants=mask()
   if(lots.length!==Math.ceil(buildings.length/72)||plants.length!==Math.ceil(trees.length/40))throw Error('Horizon mask mismatch')
   const ready=[]
   // Two older archive entries retained only roof plant after their
   // primary lots failed the approach/shoreline clip. Detect a real
   // podium so that a future complete survey automatically takes over.
   let dockStreet=false,furman=false
   function includesLot(x,z,points,a,b){
     let inside=false
     for(let i=a,j=b-2;i<b;j=i,i+=2){
       const u=points[i*3],v=points[i*3+2],U=points[j*3],V=points[j*3+2]
       if((v>z)!==(V>z)&&x<u+(U-u)*(z-v)/(V-v))inside=!inside
     }
     return inside
   }
   for(let i=0;i<count;i++){
     const n=u16(),indices=u32(),pieces=u16(),ends=[0,0,0]
     const xyz=new Float32Array(n*6),appearance=new Uint8Array(n*4),ix=new Uint16Array(indices)
     const g=new T.BufferGeometry()
     const parcel=new Int16Array(n*4)
     let vertex=0,element=0
     for(let j=0;j<pieces;j++){
       const kind=u8(),seed=u8(),base=s16()*.25,top=s16()*.25,length=u8(),cap=u8(),initial=vertex,first=element
       for(let l=0;l<length;l++){
         const x=s16()*.25,z=s16()*.25,v=vertex*3,t=vertex*2
         xyz[v]=xyz[v+3]=x;xyz[v+1]=base;xyz[v+4]=top;xyz[v+2]=xyz[v+5]=z
         appearance[t]=appearance[t+2]=kind&15;appearance[t+1]=appearance[t+3]=seed
         const next=l===length-1?initial:vertex+2
         ix[element++]=vertex;ix[element++]=next;ix[element++]=vertex+1
         ix[element++]=next;ix[element++]=next+1;ix[element++]=vertex+1
         vertex+=2
       }
       // One 8 x 11 m Brooklyn mass in the current supplement crosses
       // the north Manhattan Bridge bike lane at station 939. Keep all
       // four sides and the roof in the recess beside the approach.
       // Match its measured ring so a revised survey is never shifted.
       if(length===4&&base===0&&top===24&&window.ManhattanBridge?.access&&
          xyz[initial*3]===2251&&xyz[initial*3+2]===1309.5&&
          xyz[initial*3+6]===2241.75&&xyz[initial*3+8]===1303&&
          xyz[initial*3+12]===2237&&xyz[initial*3+14]===1309.5&&
          xyz[initial*3+18]===2247&&xyz[initial*3+20]===1315.5){
         for(let q=initial*3;q<vertex*3;q+=3){
           xyz[q]-=11
           xyz[q+2]-=16.25
         }
       }
       if(base<4&&xyz[initial*3]>1470&&xyz[initial*3]<1995&&xyz[initial*3+2]>1220&&xyz[initial*3+2]<1870){
         dockStreet||=includesLot(1838,1419,xyz,initial,vertex)
         furman||=includesLot(1651,1718,xyz,initial,vertex)
       }
       // Store positions relative to the first vertex in quarter metres.
       // A derivative of absolute world coordinates can shift a window
       // bay by metres under subpixel camera motion, especially in flight.
       for(let k=initial;k<vertex;k++){
         parcel[2*k]=Math.round((xyz[k*3]-xyz[initial*3])*4)
         parcel[2*k+1]=Math.round((xyz[k*3+2]-xyz[initial*3+2])*4)
       }
       if(cap){
         for(let l=0;l<cap*3;l++)ix[element++]=initial+u8()*2+1
       }else for(let l=1;l<length-1;l++){
         ix[element++]=initial+1;ix[element++]=initial+l*2+1;ix[element++]=initial+l*2+3
       }
       // Rasterise the footprint into the distant shadow field. The fan is
       // already triangulated for concave plans. Scan at texel centres.
       const firstCap=element-(cap?cap:length-2)*3
       if(top>6)for(let q=firstCap;q<element;q+=3){
         const a=3*ix[q],b=3*ix[q+1],c=3*ix[q+2]
         const ax=xyz[a],az=xyz[a+2],bx=xyz[b],bz=xyz[b+2],cx=xyz[c],cz=xyz[c+2]
         if(Math.min(ax,bx,cx)>5072||Math.max(ax,bx,cx)< -5016||Math.min(az,bz,cz)>2392||Math.max(az,bz,cz)< -6112)continue
         const L=Math.min(ax,bx,cx),R=Math.max(ax,bx,cx)
         const U=Math.min(az,bz,cz),V=Math.max(az,bz,cz)
         if((R-L)*(V-U)<65)continue
         for(let z=Math.floor(U/8)*8+4;z<=V;z+=8)for(let x=Math.floor(L/8)*8+4;x<=R;x+=8){
           if((x-ax)*(bz-az)<(z-az)*(bx-ax)||(x-bx)*(cz-bz)<(z-bz)*(cx-bx)||(x-cx)*(az-cz)<(z-cz)*(ax-cx))continue
           cast(x,z,top)
         }
       }
       ends[kind>>4]+=element-first
     }
     if(vertex!==n*2||element!==indices)throw Error('Waterfront mesh mismatch')
     ends[1]+=ends[0];ends[2]+=ends[1]
     g.setAttribute('position',new T.BufferAttribute(xyz,3))
     g.setAttribute('offsetXZ',new T.BufferAttribute(parcel,2))
     g.setAttribute('appearance',new T.BufferAttribute(appearance,2))
     g.setIndex(new T.BufferAttribute(ix,1));g.computeBoundingSphere()
     ready.push({g,ends})
   }
   if(offset!==bytes.length)throw Error('Waterfront length mismatch')
   const mat=new T.ShaderMaterial({
     name:'Horizon · waterfront survey',uniforms,defines:{TERRAIN_DEPTH:1},
     vertexShader:`
       #include <common>
       #include <logdepthbuf_pars_vertex>
       attribute vec2 appearance,offsetXZ;
       flat varying vec2 style;
       varying vec3 site,localSite;
       void main(){
         style=appearance;site=position;localSite=vec3(offsetXZ.x*.25,position.y,offsetXZ.y*.25);
         gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
         #include <logdepthbuf_vertex>
       }`,
     fragmentShader:`
       #include <common>
       #include <logdepthbuf_pars_fragment>
       uniform vec3 uAir;
       uniform float uMist;
       uniform vec3 uSun;
       ${groundField}
       ${airPath}
       ${harborPane}
       flat varying vec2 style;
       varying vec3 site,localSite;
       float grain(vec2 p){
         vec3 v=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
         v+=dot(v,v.yzx+33.33);return fract((v.x+v.y)*v.z);
       }
       float band(float p,float w,float pixel){
         float coverage=clamp((w-abs(fract(p)-.5))/max(.0001,pixel)+.5,0.,1.);
         return mix(coverage,w*2.,smoothstep(.33,1.15,pixel));
       }
       void main(){
         #include <logdepthbuf_fragment>
         vec3 ray=site-cameraPosition;
         float range=length(ray);
         vec3 v=ray/max(range,.001);
         vec3 n=normalize(cross(dFdx(localSite),dFdy(localSite)));
         float direct=max(0.,dot(n,uSun));
         float kind=floor(style.x+.5),id=floor(style.y+.5),seed=id/255.;
         bool glass=kind>=4.;
         vec3 wall=kind==0.?vec3(.231,.105,.075):kind==1.?vec3(.34,.245,.167):kind==2.?vec3(.45,.402,.324):vec3(.265,.255,.237);
         if(glass)wall=kind==5.||kind==13.?vec3(.067,.139,.146):kind==6.?vec3(.28,.34,.38):vec3(.117,.205,.25);
         if(kind==7.||kind==10.)wall=vec3(.067,.051,.042);
         if(kind==8.)wall=vec3(.48,.438,.36);
         vec3 base=wall*(.75+.52*seed);
         vec3 shine=vec3(0.),emission=vec3(0.);
         if(abs(n.y)>.5){
           vec2 r=site.xz+id;
           float equipment=step(.83,grain(floor(r/8.)));
           vec2 fw=fwidth(r/8.);
           float plant=band(r.x/8.,.16,fw.x)*band(r.y/8.,.21,fw.y);
           float seams=band(r.x*.056,.458,fw.x*.448)*band(r.y*.056,.454,fw.y*.448);
           base=mix(vec3(.089,.081,.074),vec3(.379,.374,.357),seed*seed)*(.83+.18*seams);
           base+=vec3(.26)*equipment*plant;
         }else{
           vec2 d=vec2(n.z,-n.x);
           float x=dot(d,localSite.xz);
           bool stone=kind==8.;
           float storey=glass?3.14+.67*seed:3.05+.351*seed;
           vec2 uv=vec2(x/(stone?2.72:glass?1.73:2.45+seed*.65)+id,site.y/storey+.05);
           vec2 delta=max(vec2(.0001),fwidth(uv));
           float fine=1.-smoothstep(.39,1.07,max(delta.x,delta.y));
           float panes=band(uv.x,glass?.447:.253,delta.x);
           float strip=band(uv.y,glass?.393:.314,delta.y);
           float cut=panes*strip;
           float blind=mix(.45,grain(floor(uv)+seed),fine);
           float stack=mix(.49,grain(vec2(floor(uv.x*.43),id)),1.-smoothstep(.58,1.96,delta.x));
           float row=mix(.48,grain(vec2(floor(uv.y),id)),1.-smoothstep(.69,1.24,delta.y));
           float shade=.39+.61*smoothstep(.2,33.,site.y);
           vec3 reflected=reflect(v,n);
           vec3 refl=normalize(reflected+vec3(.016,.04,-.016)*(blind-.5));
           float skyline=.03+.13*grain(vec2(floor(13.*refl.x+7.*refl.z),id));
           float skyView=smoothstep(skyline-.122,skyline+.11,refl.y+site.y*.00119);
           float glint=pow(max(.0001,dot(refl,uSun)),108.);
           float edge=pow(1.-min(1.,abs(dot(n,v))),3.);
           vec3 glassColor=mix(vec3(.018,.034,.047),vec3(.138,.226,.31),skyView);
           if(kind==10.)glassColor*=.40;
           if(stone)cut*=band(uv.x*.204,.325,delta.x*.204);
           if(kind==9.||kind==11.)cut=mix(cut,.92,.22);
           float ribs=band(uv.x*.32,.441,delta.x*.32);
           if(kind==10.)base=mix(vec3(.30,.158,.08),base,ribs);
           if(kind==12.){base=vec3(.20,.218,.227)*(.46+.54*band(uv.y*3.,.37,delta.y*3.));cut=0.;}
           if(!glass){
             base*=.94+.11*row;
             glassColor*=.65;
           }else{
             float panel=band(uv.x*.145,.436,delta.x*.145);
             float cap=band(uv.y*.164,.442,delta.y*.164);
             float line=band(uv.y+.16,.43,delta.y);
             float bevel=band(uv.x+.218,.46,delta.x);
             base=mix(base,glassColor,.36);
             base*=.69+.29*cap+.14*bevel;
             if(kind==5.||kind==13.)base*=vec3(.56,.8,.72);
             if(kind==6.)base+=vec3(.21,.202,.19)*(1.-panel);
             if(kind==8.)base=vec3(.59,.543,.439)*(.8+.20*cap);
             if(kind==9.)base*=.77+.34*line;
             if(kind==4.||kind==11.)base+=vec3(.062)*(1.-line);
             if(kind==7.)base*=.45;
             float paneShadow=band(uv.y*.25,.459,delta.y*.25);
             float run=band(uv.x*.081,.401,delta.x*.081);
             glassColor*=.57+.17*stack+.19*run+.18*paneShadow+.16*row;
           }
           base=mix(base,glassColor*(.61+blind*.56),cut);
           base*=shade*(.8+.2*ribs);
           float sill=band(uv.y-.115,.407,delta.y);
           base*=.76+.24*sill;
           shine=vec3(.14,.197,.288)*(edge*.43+skyView*.52+.04)*cut;
           if(glass)shine+=vec3(.93,.82,.68)*cut*glint;
           #ifdef CITY_INTERIOR
             // Surveyed waterfront facades retain their glass/solid
             // masks and the cadence of flats behind each window bay.
             vec3 fixture=nxTenancy(uv,id*3.+kind,glass?.34:.047,delta);
             fixture=harborRoom(fixture,uv,delta,glass?vec2(.894,.786):vec2(.506,.628),id*3.+kind,glass);
             float transmission=(.332+.228*blind+.183*stack)*shade;
             emission=fixture*cut*transmission*(glass?.736:.96)*(1.-edge*.49);
           #endif
         }
         vec3 color=base*(vec3(.335,.381,.449)+direct*vec3(1.29,1.15,.94))+shine;
         if(site.y<132.&&direct>.01)color*=mix(1.,occlusion(site+n*8.,uSun),.44*min(1.,direct*3.));
         gl_FragColor=vec4(color*uLight+emission,1.);
         ${airMix}
       }`
   })
   k.night?.emission(mat)
   materials.push(mat)
   for(const {g,ends} of ready){
     add(g,mat,'Horizon · surveyed waterfront')
     profiles.push({mesh:root.children.at(-1),ends})
   }
   return {lots,plants,furman,dockStreet}
 }
 let hidden=null
 if(data.waterfront){
   try{hidden=waterfront(data.waterfront)}
   catch(e){console.warn('Waterfront data unavailable',e.message)}
 }
 if(k.shared)k.shared.dockStreetSurvey=!!hidden?.dockStreet
 // The shoreline archive clips the boroughs at X=6000, X=-7600,
 // Z=6800 and Z=-22000 m. Carry its cut edges beyond the far plane.
 // Generalized from the same source rings (shore and horizon/nj).
 // Deliberately preserve the Hudson channel, Eastchester
 // Bay, Flushing Bay, the Kills and the mouth of Newtown Creek.
 const aprons=[
   // Kings and Queens
   [6000,-2716,6460,-2390,7580,-2242,9510,-1230,11480,-3100,11500,11900,3490,11900,3105,11200,2476,9443,2353,8820,2789,8580,2808,8272,2418,8186,2850,8184,2525,7829,2743,7667,2471,7636,2877,7625,2563,7535,2762,7503,2607,7265,2906,7257,2693,7149,2925,7169,2642,7030,2937,6956,2805,6800,6000,6800],
   [6000,-2771,6157,-3035,6000,-3025,6000,-11293,7440,-11301,7346,-10980,7554,-10937,7218,-10442,7802,-10180,7821,-10455,7953,-10178,8530,-10326,8616,-10465,8957,-11358,8844,-11531,8349,-11108,7730,-11436,7528,-12118,7190,-12108,7370,-12270,7219,-12172,7248,-12507,6840,-12205,6365,-12305,6637,-12899,6247,-13534,6596,-13553,6498,-13761,6895,-13949,6823,-14168,7081,-14543,6968,-14349,7694,-13683,8034,-13836,8112,-14517,7732,-14683,8167,-15570,8908,-15510,10371,-16185,11400,-16100,11480,-3100,9510,-1230,7580,-2242,6460,-2390],
   // Bronx northern and eastern edges
   [6000,-22000,-5051,-22000,-5680,-24160,-6790,-27900,6649,-27900,6000,-24500,6242,-23087,6691,-21957,6477,-21600,6774,-21220,6672,-20891,6000,-21538],
   [6000,-19677,6289,-19460,6252,-19178,6785,-18617,7288,-18590,7091,-18286,7584,-18481,8239,-17969,8863,-18063,8841,-17502,8190,-17634,8601,-17321,9891,-17514,10084,-17305,9900,-17106,8203,-17167,7701,-16966,6889,-16047,7141,-15430,6694,-15280,6000,-15966],
   // New Jersey banks landward of the survey, with Hackensack tidal reaches
   [-7600,-21690,-6410,-21595,-7110,-24200,-8080,-27500,-13300,-27500,-13300,-8120,-9820,-9320,-9290,-10394,-8482,-10046,-7987,-10215,-7775,-10469,-8112,-11184,-7600,-11153],
   [-7600,-11153,-8112,-11184,-7775,-10469,-7987,-10215,-8482,-10046,-9290,-10394,-9028,-9630,-8253,-8927,-8389,-8623,-8615,-8344,-8021,-7880,-7945,-8300,-7800,-8039,-7600,-7563],
   [-7600,-5512,-8034,-5920,-8364,-5554,-8131,-5248,-8411,-5561,-9034,-5027,-9141,-3972,-9524,-3521,-9183,-3441,-9420,-2351,-8412,-1511,-9461,-2328,-9541,-1248,-8718,-364,-8592,784,-8356,1409,-7600,978],
   [-5968,6800,-6112,7165,-5321,7350,-4389,8331,-1262,8134,-1340,7897,-2937,7960,-2279,7688,-2589,7615,-2352,7518,-2588,7490,-2340,7219,-2519,7010,-3551,6800]
 ]
 // Southern extension for the Whitehall route. Coordinates are projected
 // metres, generalized from NYC DCP boroughs (gthc-hcne, water excluded)
 // and NJOIT Office of Geographic Information Systems, Municipalities
 // Clipped Coast, Government_Boundaries/MapServer/8. The northern edge of
 // Bayonne matches the original Jersey City apron, including Port Jersey.
 const richmond=[
   -5973,14970,-5465,14717,-5058,14104,-4656,13611,-4418,13498,-4065,13463,-3824,13312,
   -3741,13198,-3754,13080,-3413,12848,-3335,12692,-3113,12157,-2729,11875,-2308,11698,
   -1948,11347,-1603,10743,-1318,10641,-1140,10520,-1080,10507,-832,10504,-771,10519,
   -572,10588,-546,10569,-544,10554,-507,10555,-505,10543,-479,10543,-456,10544,-456,10561,
   -422,10561,-410,10567,-391,10547,-370,10565,-353,10574,-332,10588,-320,10597,-308,10584,
   -272,10609,-258,10612,-244,10625,-225,10664,-240,10676,-270,10705,-249,10725,-139,10625,
   -126,10638,-313,10803,-287,10829,-101,10664,-86,10681,-270,10847,-213,10905,-151,10856,
   -148,10837,-29,10741,-14,10759,-203,10914,-181,10937,-202,10952,-90,11130,-12,11140,
   -68,11225,10,11331,414,11903,859,11819,438,11929,653,12168,581,12250,807,12403,
   1154,12597,1559,12675,1626,12768,1762,12641,1742,12742,2190,12868,2417,13050,2568,13064,
   2969,13310,3240,13313,3561,13694,3591,13800,3720,13815,3621,14013,3553,14721,3450,15408,
   3374,16222,3322,16775,3101,17900,-6100,17900
 ]
 const bayonne=[
   -1262,8134,-4389,8331,-5321,7350,-6112,7165,-6005,7548,-5935,7979,-6026,8135,-5837,8362,
   -5850,8492,-5852,9342,-5608,9343,-5706,9904,-5689,10291,-5857,10468,-5811,10740,-5685,10902,
   -5660,11180,-5863,11207,-5856,11561,-5668,11678,-5641,12098,-5776,12248,-5861,12684,
   -5772,12789,-5787,13194,-5781,13704,-5630,13860,-5445,13862,-5055,13370,-4380,13046,
   -3910,12592,-3925,12285,-3820,12071,-3735,12017,-4002,11875,-3994,11743,-3741,11844,
   -3669,11793,-3334,11607,-3174,11462,-3102,11537,-2485,11260,-2230,10974,-2008,10351,
   -2023,10139,-2202,10228,-2790,9765,-2861,9566,-3019,9607,-3239,9780,-3382,9742,-3903,9625,
   -4376,9842,-4372,9678,-4120,9586,-2892,9116,-1226,8938,-1249,8549,-2574,8629,-3839,8827,
   -3907,8818,-3880,8632,-3599,8583,-3610,8473,-3545,8405,-3347,8314,-3212,8308,-3041,8423,
   -2497,8392,-2474,8336,-1981,8294,-1823,8342,-1396,8317,-1263,8277
 ]
 const bank=shader('Horizon · quay wall and terrain','BANK')
 // Keep this a separate mesh and skip all of its draws north of the bay.
 function lowerShore(){
   const p=[],label=[],ix=[]
   function point(x,y,z,code=2){
     p.push(x,y,z);label.push(code);return label.length-1
   }
   function ring(raw){
     const line=[],start=label.length
     for(let i=0;i<raw.length;i+=2){
       const x=raw[i],z=raw[i+1]
       line.push(new T.Vector2(x,z))
       point(x,1,z,0);point(x,-2,z,1)
     }
     for(let i=0;i<raw.length;i+=2){
       const a=start+i,b=start+(i+2)%raw.length
       ix.push(a,a+1,b+1,b+1,b,a)
     }
     for(const [a,b,c] of T.ShapeUtils.triangulateShape(line,[]))ix.push(start+2*a,start+2*c,start+2*b)
   }
   ring(richmond);ring(bayonne)
   // TIN strips. North Shore ground samples in metres, based on the
   // 5zhs-2jue footprint elevations at 140m spacing near St George.
   function hill(xs,zs,samples){
     // Carry a zero sample down below the estuary to stop the last
     // triangle of each ridge from poking across the surveyed shoreline.
     const base=label.length,n=xs.length
     for(let j=0;j<zs.length;j++)for(let i=0;i<n;i++){
       const a=point(xs[i],samples[j][i]||-72,zs[j])
       if(i&&j&&(samples[j][i]||samples[j][i-1]||samples[j-1][i]||samples[j-1][i-1]))ix.push(a-n-1,a-1,a,a,a-n,a-n-1)
     }
     // Match tree roots to the two triangles either side of the diagonal.
     return (x,z)=>{
       let i=xs.findIndex(t=>t>x)-1,j=zs.findIndex(t=>t>z)-1
       if(i<0||j<0)return 1
       const u=(x-xs[i])/(xs[i+1]-xs[i]),v=(z-zs[j])/(zs[j+1]-zs[j]),a=(base+j*n+i)*3+1
       return Math.max(1,p[a]*(1-Math.max(u,v))+p[a+3*n+3]*Math.min(u,v)+(u>v?p[a+3]*(u-v):p[a+3*n]*(v-u)))
     }
   }
   const si=hill([-3920,-3060,-2210,-1740,-1580,-1300,-1160,-1020,-880,-740,-600,-460,-320,-180,0,460,1290,2540,3000],
     [10547,10630,10760,10890,11020,11150,11410,11670,12200,12560,13060,13600,14320,15300,16970],[
      [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
      [0,0,0,0,0,0,10,10,5,3,0,0,0,0,0,0,0,0,0],
      [0,0,0,0,0,15,21,33,19,13,6,6,0,0,0,0,0,0,0],
      [0,0,0,0,8,28,30,39,40,35,23,18,8,0,0,0,0,0,0],
      [0,0,0,0,9,16,37,38,46,48,37,30,20,5,0,0,0,0,0],
      [0,0,0,3,11,18,28,31,51,54,37,27,24,8,0,0,0,0,0],
      [0,0,0,10,10,22,26,31,40,52,41,29,21,15,3,0,0,0,0],
      [0,0,0,13,19,27,35,58,62,46,31,51,17,11,9,0,0,0,0],
      [0,2,26,32,36,41,52,63,77,71,69,54,24,18,15,0,0,0,0],
      [0,10,27,33,53,60,61,82,92,87,84,69,37,30,23,9,0,0,0],
      [0,21,31,56,72,79,78,87,91,102,90,79,48,45,32,15,12,0,0],
      [0,33,48,62,77,79,95,101,103,99,95,91,73,63,51,27,21,24,0],
      [0,42,59,68,87,106,112,115,111,112,110,107,89,72,57,29,24,33,0],
      [0,33,54,65,76,91,115,121,117,123,120,105,91,85,67,26,19,24,0],
      [0,33,54,65,76,91,115,121,117,123,120,105,91,85,67,26,19,24,0]
   ])
   const nj=hill([-5550,-5220,-4900,-4490,-4050,-3550,-2910,-2410,-2270],
     [7310,8130,9260,9980,10430,10950,11310,11780,12320,12950,13280],[
      [0,0,0,0,0,0,0,0,0],[0,9,14,0,0,0,0,0,0],[0,13,18,0,0,0,0,0,0],
      [0,13,20,0,0,0,0,0,0],[0,9,18,15,2,2,2,0,0],[0,9,18,14,10,5,4,2,0],
      [0,6,13,15,10,4,0,0,0],[0,4,9,14,6,0,0,0,0],[0,6,9,12,3,0,0,0,0],[0,4,6,5,0,0,0,0,0],[0,0,0,0,0,0,0,0,0]
   ])
   const bk=hill([2680,3000,3300,3650,4250,4780,5730,6560],[6800,7370,8080,8930,9600,10210,10840,11680],
      [[0,0,0,0,0,0,0,0],[0,1,6,16,27,39,42,44],[0,1,9,24,47,51,43,38],[0,3,11,25,48,43,31,28],
       [0,9,18,28,40,32,21,22],[0,7,12,27,31,23,19,12],[0,0,11,20,25,17,13,8],[0,0,0,0,0,0,0,0]])
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Int16BufferAttribute(p,3));g.setAttribute('bank',new T.Uint8BufferAttribute(label,1))
   g.setIndex(ix);g.computeBoundingSphere()
   add(g,bank,'Horizon · Upper Bay shoreline')
   profiles.push({mesh:root.children.at(-1),ends:[ix.length,ix.length,ix.length],south:7165})
   return {si,bk,nj}
 }
 // Surveyed skyline of the St George ridge. Each record contains
 // x,z,roof elevation,width,depth,orientation and a facade class.
 // NYC Building Footprints 5zhs-2jue, generalized to coarse masses.
 function portDistricts(){
   const {si,bk,nj}=lowerShore()
   let state=2087
   const draw=()=>(state=Math.imul(1664525,state)+1013904223>>>0)/4294967296
   for(const [x,z,h,w,d,a,t] of [
      [-1122,10684,52,38,23,11,4],[-903,10695,32,36,25,137,4],[-1092,10760,91,66,14,-92,1],
      [-814,10778,37,40,15,148,0],[-1001,10789,85,66,17,54,1],[-1155,10794,49,30,27,-78,0],
      [-871,10799,44,52,32,49,1],[-1505,10822,35,67,50,-149,1],[-661,10853,39,32,45,58,0],
      [-927,10857,55,53,17,49,1],[-1436,10865,74,29,41,-156,0],[-1592,10868,38,48,15,-114,1],
      [-600,10875,38,57,49,153,0],[-739,10877,39,42,50,152,0],[-526,10906,44,55,25,153,0],
      [-633,10915,54,71,25,-31,1],[-413,10934,60,67,47,-67,4],[-791,10949,56,19,16,156,0],
      [-754,10963,55,49,25,153,1],[-709,10971,53,23,42,-27,1],[-624,10985,57,47,29,63,0],
      [-232,10994,46,47,35,123,0],[-1642,11000,33,62,10,83,1],[-598,11001,50,40,15,64,0],
      [-477,11014,42,26,13,47,0],[-781,11015,62,62,48,-27,0],[-512,11026,45,26,17,56,0],
      [-1043,11054,66,57,30,145,0],[-439,11056,41,25,21,43,0],[-1662,11061,31,60,10,-98,1],
      [-825,11064,65,41,18,154,1],[-424,11068,47,19,13,43,0],[-471,11071,48,42,23,-47,0],
      [-1609,11097,32,59,12,158,1],[-426,11100,54,52,43,-137,1],[-170,11107,42,58,31,38,1],
      [-863,11108,71,41,18,-25,1],[-518,11120,63,78,49,133,4],[-1562,11125,35,68,27,158,1],
      [-1804,11132,25,31,30,58,0],[-756,11179,60,52,43,-138,1],[-1422,11189,43,63,14,-18,1],
      [-104,11197,34,39,33,35,1],[-1363,11219,48,63,14,167,1],[-367,11248,40,22,12,43,0],
      [-232,11279,33,63,37,-48,4],[-563,11402,42,37,23,-137,0],[-340,11426,35,83,52,9,4],
      [-1790,11580,45,40,52,27,0],[-642,11778,49,17,10,-31,1],[-167,11820,30,44,23,-169,0],
      [-595,11897,67,14,12,174,0],[-573,11900,72,15,12,178,0],[-1739,11994,57,75,31,-136,1],
      [-1798,12024,62,51,33,-48,1],[193,12051,47,53,64,112,4],[276,12174,25,40,26,-139,4],
      [327,12221,25,52,42,-140,4],[-163,12280,44,69,25,79,0],[302,12330,26,46,20,178,0],
      [1415,12723,29,89,31,-10,0],[1689,12757,31,83,27,-103,0],[1925,12924,54,32,16,-114,1],
      [2245,13021,42,107,41,65,1],[1234,13110,29,48,25,-27,4],[-661,13166,140,79,21,87,1],
      [2168,13214,36,55,17,-115,1],[1056,13270,49,86,62,70,0],[-701,13506,110,98,41,-100,1],
      [85,14181,115,38,40,166,1]
   ]){
     if(z>11500&&h<si(x,z)+6)continue
     place(x,z,0,h,w,d,a,t)
     if(d>24&&h>39)place(x,z,h,4,w*.49,d*.48,a,3)
   }
   // Repeating low stock at the water's edge, higher apartments behind.
   // Fill only the interiors of the interpolated dry strips.
   for(let j=0;j<3;j++){
     const [floor,x0,x1,z0,z1,spacing]=[
       [si,-2720,2500,10715,14150,86],
       [nj,-5380,-2550,8140,12270,111],
       [bk,2790,5030,6910,11360,105]
     ][j]
     const s=k.eco?spacing*1.38:spacing
     for(let u=x0;u<x1;u+=s)for(let v=z0;v<z1;v+=s){
       const x=u+draw()*s*.5,z=v+draw()*s*.54,y=floor(x,z)
       if(y<2.5)continue
       const core=!j&&x> -1610&&x<50&&z<11450
       if(!core&&draw()<(j?.86:.22)){
          const high=draw()<.1,a=j===1?4:j===2?-7:37
          place(x,z,0,y+7+draw()*(j===2?18:8)+(high&&j===2?27:0),26+draw()*31,17+draw()*22,a,draw()*3.7|0)
       }
       if(core&&z<10800)continue
       if(j&&draw()>.52)continue
       const n=j?1:k.eco?2:4
       for(let i=0;i<n;i++){
         const X=x+27*i,Z=z+41*draw(),h=floor(X,Z)
         if(h>2)place(X,Z,h-1,12+draw()*12,32+draw()*38,0,0,0,true)
       }
     }
   }
   for(let j=0;j<68;j++){
     const x=-1474+9.45*j,z=10534+Math.max(0,-1075-x)*.48+draw()*24
     place(x,z,2,8+draw()*10,10+draw()*15,1,0,0,true)
   }
   for(let j=0;j<35;j++){
     const x=-853+6.95*j,z=10528+(x+850)*.33+draw()*14
     place(x,z,2,9+draw()*9,10+draw()*13,1,0,0,true)
   }
   for(let j=0;j<43;j++){
     const x=-149+12*j,z=11120+18.9*j+draw()*28
     place(x,z,1,7+draw()*13,17+draw()*25,0,0,0,true)
   }
   for(let j=0;j<14;j++){
     const x=-347+j*28,z=11060+43*j
     place(x,z,0,16+draw()*12,18+draw()*12,24+draw()*20,37,1)
   }
   // Sunset Park's Army Terminal sheds and Industry City blocks, long
   // low port buildings between large tide-facing piers.
   for(let i=0;i<9;i++){
     place(3022+i*7,6970+i*87,0,26+i%4*3,187,47,5,1)
     place(3211+i*7,6969+i*87,0,22+i%5*4,130,46,5,0)
   }
   for(let i=0;i<2;i++)place(2704+i*106,8979,0,37,329,76,86,1)
   for(let j=0;j<11;j++){
     const x=2850+86*j
     place(x,9644+j*137,0,bk(x,9644+j*137)+32+12*(j%4),56,31,21,1)
   }
   for(let j=0;j<8;j++)for(let i=0;i<2;i++){
     const x=-3900+j*283
     place(x,8860+i*128-j*28,0,13+4*(j%2),221,76,6,3)
   }
 }
 const coast=new T.BufferGeometry()
 const count=land.length/4,total=count+aprons.reduce((n,p)=>n+p.length/2,0)
 const pos=new Int16Array(total*3),labels=new Uint8Array(total)
 const coastIndex=new Uint16Array(indices.length+3*(total-count))
 coastIndex.set(indices)
 for(let i=0,j=0,n=0;i<land.length;i+=4){
   pos[j++]=land[i];pos[j++]=land[i+1];pos[j++]=land[i+2];labels[n++]=land[i+3]
 }
 let end=indices.length,next=count
 for(const ring of aprons){
   const initial=next,line=[]
   for(let i=0;i<ring.length;i+=2){
     const x=ring[i],z=ring[i+1]
     pos[next*3]=x;pos[next*3+1]=1;pos[next*3+2]=z;labels[next++]=3
     line.push(new T.Vector2(x,z))
   }
   for(const [a,b,c] of T.ShapeUtils.triangulateShape(line,[])){
     coastIndex[end++]=initial+a;coastIndex[end++]=initial+c;coastIndex[end++]=initial+b
   }
 }
 coast.setAttribute('position',new T.BufferAttribute(pos,3))
 coast.setAttribute('bank',new T.BufferAttribute(labels,1))
 coast.setIndex(new T.BufferAttribute(coastIndex.subarray(0,end),1))
 add(coast,bank,'Outer boroughs and Palisades')
 const box=new T.BoxGeometry(),card=new T.PlaneGeometry()
 const wall=shader('Horizon · window bands','TOWER'),leaf=shader('Horizon · treeline','GROVE')
 const span=3320
 function place(x,z,y,h,w,d,a,paint,tree=false){
  const i=Math.floor(x/span),j=Math.floor(z/span)
  let id=(i*100+j)*2+Number(tree),cell=cells.get(id)
  if(!cell)cells.set(id,cell={i,j,tree,p:[]})
  cell.p.push(x,Math.round(y),z,paint,Math.round(w),Math.round(h),Math.round(d),a)
 }
 // The banks nearest Manhattan have identifiable silhouettes even at
 // street level. Local coordinates are surveyed projected metres. All
 // solids share one box and compact instanced transformation records.
 function banks(){
   const {sin,cos,atan2,hypot,PI}=Math
   const charcoal=0x273636,iron=0x304649,white=0xf5efe2,silver=0xb5babb,
     pine=0x405e36,grass=0x648149,lime=0x57713b,brick=0x984e37,patina=0x50867a,
     red=0xd11b12,slate=0x666a65,rock=0x8c8a7d,sand=0xd3c0a5,cream=0xf1e5c8
   const deckMat=new T.ShaderMaterial({
     name:'Horizon · pier streets and terminals',uniforms,
     vertexShader:`
       #include <common>
       #include <logdepthbuf_pars_vertex>
       attribute vec4 base;
       attribute vec4 scaleSpin;
       attribute vec4 colorway;
       varying vec4 surface;
       varying vec3 tint;
       varying vec3 ray;
       uniform vec3 uSun;
       void main(){
         float c=cos(base.w),s=sin(base.w),c2=cos(scaleSpin.w),s2=sin(scaleSpin.w);
         mat2 yaw=mat2(c,-s,s,c),roll=mat2(c2,s2,-s2,c2);
         vec3 p=position*scaleSpin.xyz;
         vec3 n=normal;
         p.xy=roll*p.xy;n.xy=roll*n.xy;
         p.xz=yaw*p.xz;n.xz=yaw*n.xz;
         p+=base.xyz;
         float direct=max(0.,dot(n,uSun));
         surface=vec4((abs(normal.x)>.5?position.z*scaleSpin.z:position.x*scaleSpin.x),position.y*scaleSpin.y,p.y,colorway.a*255.);
         tint=colorway.rgb*(vec3(.44,.49,.56)+vec3(1.22,1.1,.98)*direct);
         ray=p-cameraPosition;
         gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
         #include <logdepthbuf_vertex>
       }`,
     fragmentShader:`
       #include <common>
       #include <logdepthbuf_pars_fragment>
       varying vec4 surface;
       varying vec3 tint;
       varying vec3 ray;
       uniform vec3 uAir;
       uniform float uMist;
       uniform sampler2D uGreen;
       ${airPath}
       void main(){
         #include <logdepthbuf_fragment>
         vec3 finishColor=tint;
         if(surface.w>.5){
           vec2 p=surface.xy;
           if(surface.w<1.5){
             vec2 q=p.yx*vec2(10.,4.4);
             q.y+=.5*mod(floor(q.x),2.);
             float aa=max(.001,length(fwidth(q)));
             float mortar=min(abs(fract(q.x+.5)-.5),abs(fract(q.y+.5)-.5));
             float grain=texture2D(uGreen,floor(q)/128.).r;
             finishColor*=mix(.87+.25*grain,1.,smoothstep(.42,1.3,aa));
             finishColor+=vec3(.092)*clamp((.052-mortar)/aa+.5,0.,1.)*(1.-smoothstep(.6,1.4,aa));
             finishColor*=.72+.28*smoothstep(2.,8.,surface.z);
           }else if(surface.w<2.5){
             float plank=p.x*3.71;
             float px=max(.003,fwidth(plank));
             float width=abs(fract(plank)-.5);
             float groove=clamp((.059-width)/px+.5,0.,1.);
             vec2 q=vec2(floor(plank)+.5,p.y*1.6);
             float splits=texture2D(uGreen,q/128.).r;
             float stain=texture2D(uGreen,p*vec2(.6,.018)).r;
             float water=smoothstep(1.06,2.91,surface.z+.59*stain+.36*splits);
             finishColor=mix(vec3(.034,.026,.019),tint,water)*(.5+.6*splits+.47*stain);
             finishColor*=1.-.56*groove*(1.-smoothstep(.65,1.2,px));
           }else{
             vec2 q=p*vec2(.42,.33);
             float n=texture2D(uGreen,p*.024).r;
             float light=.62+.63*clamp(ray.y/max(.01,length(ray))+.52,0.,1.);
             finishColor=tint*(.66+.38*n+.47*fract(q.y))*light;
             finishColor+=vec3(.104,.136,.147)*smoothstep(12.,19.,surface.z);
           }
         }
         gl_FragColor=vec4(finishColor*uLight,1.);
         ${airMix}
       }`
   })
   materials.push(deckMat)
   const color=new T.Color(),origin=[],shape=[],paint=[]
   const B=(x,y,z,w,h,d,t,yaw=0,roll=0)=>{
     origin.push(x,y,z,yaw);shape.push(w,h,d,roll)
     color.set(t)
     paint.push(Math.round(color.r*255),Math.round(color.g*255),Math.round(color.b*255),z<10300?0:t===0xb57966?1:t===0xaba191?2:t===0x34586b?3:0)
   }
   function flush(name,x,z,radius,range=0){
     const g=new T.InstancedBufferGeometry()
     g.setIndex(box.index)
     g.setAttribute('position',box.attributes.position)
     g.setAttribute('normal',box.attributes.normal)
     g.setAttribute('base',new T.InstancedBufferAttribute(new Float32Array(origin),4))
     g.setAttribute('scaleSpin',new T.InstancedBufferAttribute(new Float32Array(shape),4))
     g.setAttribute('colorway',new T.InstancedBufferAttribute(new Uint8Array(paint),4,true))
     g.instanceCount=origin.length/4
     g.boundingSphere=new T.Sphere(new T.Vector3(x,25,z),radius)
     add(g,deckMat,'Horizon · '+name)
     profiles.push({mesh:root.children.at(-1),ends:range?[36,36,36]:[0,36,36],range})
     origin.length=shape.length=paint.length=0
   }
   function frame(x,z,a){
     const point=(u,v)=>[x+u*cos(a)+v*sin(a),z-u*sin(a)+v*cos(a)]
     const box=(u,y,v,w,h,d,t,yaw=0,roll=0)=>{
       const [X,Z]=point(u,v)
       B(X,y,Z,w,h,d,t,a+yaw,roll)
     }
     const bar=(u,y,v,U,Y,r,t)=>box((u+U)*.5,(y+Y)*.5,v,hypot(U-u,Y-y),r,r,t,0,atan2(Y-y,U-u))
     const tree=(u,v,seed=0)=>{
       const [X,Z]=point(u,v)
       const w=10+Math.abs(seed*31)%8,h=8+Math.abs(seed*13)%8
       place(X,Z,1,h,w,1,0,0,true)
       B(X,3.4,Z,.76,5.1,.86,charcoal)
       B(X+1,1.36,Z,w*.66,.09,w*.66,0x334a2c,a)
     }
     return {box,bar,tree,point}
   }
   function dial(x,y,z,a,r,n){
     const {box,bar}=frame(x,z,a)
     for(let i=0;i<n;i++){
       let t=i*2*PI/n,u=(i+1)*2*PI/n
       bar(cos(t)*r,y+sin(t)*r,.07,cos(u)*r,y+sin(u)*r,r*.142,white)
     }
     for(let i=0;i<12;i++){
       const t=i*PI/6
       bar(cos(t)*.7*r,y+sin(t)*.7*r,.2,cos(t)*.91*r,y+sin(t)*.91*r,r*.097,white)
     }
     bar(0,y,.31,r*.66,y+.356*r,.113*r,white)
     bar(0,y,.31,-r*.409,y+.21*r,.154*r,white)
   }
   // Lackawanna's terminal roof lights, ferry slips and 203-foot tower.
   {
     const {box,bar}=frame(-2554,-25,1.414)
     box(0,12.3,0,140,7.36,18.7,brick)
     box(0,16.17,0,142,1.36,21.4,patina)
     box(0,17.59,-1,141,1.69,17.9,patina)
     for(let n=-2.5;n<3;n++){
       box(n*22.32,7.5,9.9,16,14,1.12,charcoal)
       box(n*22.32,14.4,9.9,13.2,2,1.04,iron)
       box(n*22.32,16.29,10.95,16.72,.52,.69,cream)
       box(n*22.32,10.7,10.58,15.26,.78,.58,sand)
       box(n*22.32,12.34,10.62,.6,5.05,.64,rock)
     }
     for(let n=-3;n<4;n++)box(n*22.32,8.97,9.94,3.74,17.83,2.44,brick)
     for(let t of [-1,1]){
       box(t*65.5,18.51,0,12.8,3.14,18.59,patina)
       bar(t*65.5-7.1,20.08,10.36,t*65.5,22.89,1.17,patina)
       bar(t*65.5,22.89,10.36,t*65.5+7.1,20.08,1.17,patina)
     }
     const hall=frame(-2690,102,.572)
     for(let n=-3;n<4;n++){
       hall.box(0,10.32,13*n,126.4,1.82,11.43,slate)
       hall.box(0,11.32,13*n,117.43,.75,3.93,rock)
     }
     const tower=frame(-2573,-68,1.414)
     for(let [y,w,h,c] of [[15.1,19,11,brick],[22,15,4.2,patina],[33.17,10.5,18.6,patina],[43.3,13.2,2.4,patina],[48.19,11.88,7.4,iron],[52.3,14,1.2,patina],[54.4,11.8,3.07,patina],[57.3,7.54,3.2,patina],[60.23,3.59,3.36,patina],[65.3,.64,8.2,rock]])tower.box(0,y,0,w,h,w,c)
     for(let t of [-1,1]){
       for(let u of [-1,1])tower.box(5.14*t,33.14,5.14*u,1.09,18.87,1.06,0x7ba693)
       tower.box(0,33.21,5.42*t,4.81,19.01,.61,charcoal)
       for(let i=0;i<10;i++)tower.box(0,25.21+i*1.8,5.78*t,i%3?1.72:.92,.812,.28,cream)
       const [x,z]=tower.point(0,5.99*t)
       dial(x,48.28,z,t>0?1.414:1.414+PI,3.52,12)
     }
   }
   // Pier A and the promenade along Sinatra Drive.
   {
     const {box,tree}=frame(-2625,-198,.346)
     box(0,1.119,0,190,.19,88,sand)
     box(0,1.472,0,181,.131,77,grass)
     box(-56,1.426,0,3.6,.12,86,cream)
     for(let s of [-1,1])for(let i=-7;i<8;i++)tree(11.65*i,35*s,i+s*9)
     for(let j=0;j<12;j++)tree(-87+(j%4)*8,-21+Math.floor(j/4)*19,j+32)
     box(87,5.73,4,10.1,1.07,10.1,pine)
     box(87,6.9,4,6.5,1.28,6.5,pine)
     for(let i=0;i<4;i++)box(87+(i%2-.5)*8,3.06,4+(i<2?-4:4),.63,4.8,.6,white)
     const esplanade=frame(-2745,-220,.346)
     esplanade.box(-4.71,1.127,-189.34,9.27,.17,374.8,rock)
     for(let i=0;i<27;i++)esplanade.tree(-6,-i*13.8,12+i)
   }
   // Maxwell Place occupied the old industrial parcels after portions
   // of the NJ survey. Keep the historic layers under a lower streetwall.
   for(let [x,z] of [[-3036,-1171],[-3125,-1322]]){
     const {point}=frame(x,z,.349)
     place(x,z,0,21,118,96,20,0)
     for(let t of [-1,1]){
       const [a,b]=point(-5,t*33)
       place(a,b,21,17,93,28,20,t<0?1:0)
       const [u,v]=point(41,t*33)
       place(u,v,21,17,10,28,20,4)
       const [l,h]=point(-18,t*33)
       place(l,h,38,3,43,14,20,3)
     }
     const [a,b]=point(-47,0)
     place(a,b,21,16,19,42,20,1)
   }
   for(let [x,z,a,n] of [[-2842,-673,.279,14],[-2875,-1165,.568,7],[-2972,-1267,.892,7],[-3174,-1476,.348,6]]){
      const path=frame(x,z,a)
      for(let j=0;j<n;j++)path.tree(-5,-14*j,26+j+n)
   }
   // The harbor islets of Pier C are absent from the generalized shore.
   {
     const c=frame(-2764,-443,.354)
     c.box(-23,1.855,0,38,.88,5.41,sand)
     c.box(0,.367,0,35.42,2.48,74.015,rock)
     c.box(0,1.561,0,31.96,.36,72.2,pine)
     c.box(0,.621,0,46.55,2.21,49.47,rock)
     c.box(0,1.837,0,42.55,.41,46.47,grass)
     c.box(-2,3.119,-22,6.831,2.657,10.19,brick)
     for(let j=-2;j<3;j++)c.tree(11,12.57*j,j+18)
   }
   flush('Hoboken Terminal and Pier A',-2845,-705,974)
 // Jersey City. The eight-sided Colgate dial and the long pier edges
   // are deliberately low enough to leave the surveyed towers visible.
   {
     const a=1.973,{box,bar}=frame(-1685,2473,a)
     for(let i=0;i<2;i++)box(0,11,0,15.13,15.13,.67,charcoal,0,PI*.25*i)
     box(0,11,.3,14.82,14.82,.42,charcoal)
     for(let t of [-1,1]){
       bar(t*6,3.78,-.84,t*1.1,10.17,.97,slate)
       box(t*6,2.173,-.78,1.2,4.342,1.208,slate)
     }
     dial(-1685,11,2473,a,7.79,8)
     const exchange=frame(-1667,2246,.418)
     exchange.box(0,1.19,0,105,.429,10,silver)
     for(let t of [-1,1])for(let j=-4;j<=4;j++)exchange.box(11*j,2.66,t*4.21,.48,2.76,.51,white)
     exchange.box(46,5.37,0,13.9,1.27,12.77,cream)
     exchange.box(46,6.29,0,8.32,.85,8.6,cream)
     const greenway=frame(-1779,2146,.426)
     for(let j=-7;j<=10;j++)greenway.tree(-5,-j*12.8,25+j)
     const newport=frame(-2310,693,.456)
     newport.box(0,1.11,0,353,.199,41,sand)
     newport.box(0,1.23,0,338,.21,32,lime)
     for(let t of [-1,1])for(let i=-11;i<=10;i++)newport.tree(i*13,13.55*t,32+i+t)
     const harborside=frame(-2254,1219,.463)
     harborside.box(0,1.257,0,335,.289,78,rock)
     harborside.box(0,1.439,0,324,.185,66,slate)
     for(let j=-5;j<=4;j++){
       harborside.box(j*30,1.59,0,.57,.136,53.3,cream)
       for(let i=-3;i<=3;i++)if((i+j)%4)harborside.box(j*30+3.4,2.34,i*7,5.16,1.37,2.11,[white,silver,iron,rock][Math.abs(i+j)%4])
     }
     for(let i=0;i<28;i++)harborside.tree(-162+i*11,-34,34+i)
   }
   if(hidden){
     // Ribbed limestone jacket, 99 Hudson. Frame the offset south and
     // east walls rather than drawing another sleeve over the glass.
     const limestone=frame(-1951.04,2205.05,.3489)
     for(let [u,v,w] of [[20.96,10,15.8],[15.99,-10.57,20.8]]){
       for(let j=0;j<4;j++)limestone.box(u+.59,116.82,v+(j-1.5)*w*.267,1.07,188.21,1.113,sand)
     }
     for(let n=0;n<4;n++)limestone.box(-16.5+4.687*n,116.67,13.61,1.124,188.073,1.051,cream)
     for(let t of [63.6,121.45,181.66,211.14]){
       limestone.box(21.07,t,9.61,.941,.876,16.13,sand)
       limestone.box(16.44,t,-10.25,.679,.844,21.78,sand)
       limestone.box(-9.38,t,13.07,21.71,.826,.855,sand)
     }
     const office=frame(-1739,2381,.349)
     for(let side of [-1,1]){
       for(let y=225;y<235;y+=2.5)office.box(24.91*side,y,.21,.72,.865,42.77,slate)
       for(let t of [-24.12,24.12])office.box(31.19*side,118,t,.91,182.91,1.12,0x7796a1)
     }
     // Alternating metal fascias separate Sable's offset residential blocks.
     for(let j=0;j<8;j++){
       const slab=frame(-2248+(j%2?-3.3:3.3),1736+(j%3-1)*3.6,.349)
       slab.box(0,214*(j+1)/8+.42,0,34.73,1.017,43.96,charcoal)
     }
   }
   flush('Exchange Place and Newport',-2051,1577,1119)
   // Hunters Point's railroad transfer bridges and Gantry Plaza.
   {
     for(let [x,z] of [[1644,-4013],[1658,-4048]]){
       const {bar,box}=frame(x,z,-1.271)
       box(0,1.24,-4,9.12,.391,32.6,slate)
       for(let s of [-1,1]){
         for(let t of [-1,1])box(s*4.35,10.33,4.77*t,1.1,19.12,1.21,iron)
         for(let j=0;j<3;j++){
           bar(-4.45,2.82+4.77*j,s*4.6,4.45,7.56+4.77*j,.67,iron)
           bar(4.45,2.82+4.77*j,s*4.6,-4.45,7.56+4.77*j,.59,iron)
         }
         box(s*4.46,16.72,0,.83,1.326,13.74,red)
         box(0,18.26,s*4.66,12.8,3.21,1.118,red)
         box(0,20.05,s*4.66,13.11,.6,1.24,charcoal)
       }
       for(let j=-3;j<=3;j++)box(1.517*j,18.342,5.293,1.049,1.52,.13,cream)
     }
     // A simplified red script and bottle on an open lattice. Projected
     // height across the river is typically less than 20 screen pixels.
     const {bar,box}=frame(1616,-4308,-1.569)
     for(let j=-5;j<=5;j++){
       box(j*5.619,7.917,0,.321,14.23,.473,slate)
       if(j<5)bar(j*5.619,1.59,0,(j+1)*5.619,13.98,.229,rock)
     }
     for(let y of [3.45,7.7,13.98])box(0,y,0,57.94,.27,.359,slate)
     function script(points){
       for(let j=2;j<points.length;j+=2)bar(points[j-2],points[j-1],.467,points[j],points[j+1],.96,red)
     }
     script([-22,2,-17,13,-20,11,-22,13,-16,14,-13.4,13,-14.8,10,-19,9,-15,8,-12,9,-14,6,-10,7,-11,2,-8,9,-6,8,-9,6,-6,5,-4,8,-2,6,1,9,-1,5,1,5])
     script([10,12,9,14,6,13,3,9,3,5,8,5,11,9,12,6,10,5,8,7,13,7,18,13,16,6,14,5,20,8,18,6,20,5,22,9,21,5,24,5])
     script([0,11,1.3,11])
     box(-26,7.1,.579,3.871,10.743,.562,0x582721)
     box(-26,13.779,.579,1.79,4.761,.598,0x78462b)
     box(-26,15.801,.626,2.632,.532,.652,white)
     box(-26,7.363,.932,3.911,3.37,.291,red)
     box(-26,7.322,1.094,3.735,.977,.173,white)
     const walk=frame(1628,-4207,.314)
     walk.box(9,1.153,46,16,.21,170,sand)
     for(let i=0;i<10;i++)walk.tree(13.7,-15+14*i,i+43)
     const park=frame(1599,-4329,.024)
     park.box(13,1.106,-11,27,.199,210,grass)
     park.box(4,1.277,-11,5.4,.18,212,sand)
     for(let j=-7;j<8;j++)if(Math.abs(-11+14*j+21)>54)park.tree(10,-11+14*j,j+58)
     for(let j=0;j<31;j++){
       let x=1695+j*6.25,z=-3968+14.6*j
       if(j>=13){x-=3.12*(j-13);z+=.65*(j-13)}
       frame(x,z,.34).tree(2,1,36+j)
     }
   }
   flush('Gantry Plaza and Hunters Point',1686,-4066,660)
   // Dock cranes and pier shed roofs, oriented from the 2024 NYC OTI
   // orthos. Below the Manhattan waterfront the long Red Hook wharfs
   // and the twin port peninsulas read as different industrial horizons.
   function crane(x,z,a,hue,scale,lift){
     const {box,bar}=frame(x,z,a),r=scale,b=lift?54:11
     for(let sign of [-1,1]){
       const v=8*r*sign
       for(let t of [-1,1]){
         bar(t*15*r,2,v,t*9*r,36*r,2.89*r,hue)
         box(t*15*r,2.51,v,9*r,3.45*r,4*r,iron)
       }
       bar(-17*r,21*r,v,16*r,21*r,2.11*r,hue)
       bar(8*r,36*r,v,11*r,74*r,2.57*r,hue)
       bar(-31*r,36*r,v,11*r,74*r,.94*r,slate)
       bar(11*r,74*r,v,(lift?34:64)*r,(36+b)*r,.98*r,slate)
     }
     box(-11*r,36*r,0,55*r,4*r,18*r,hue)
     box(-27*r,41*r,0,17*r,7*r,14*r,silver)
     bar(13*r,36*r,0,(lift?34:64)*r,(36+b)*r,3.4*r,hue)
     box(10*r,74*r,0,5*r,3*r,19*r,hue)
   }
   for(let i=0;i<4;i++)crane(i<2?1576+i*18:1653+(i-2)*24,i<2?4061-i*46:3793-(i-2)*61,-2.84,0x9d4a39,.754,i===1)
   flush('Red Hook container dock',1613,3913,285,4840)
   for(let i=0;i<7;i++)crane(-2462+134*i,8305-i*10,-1.5,0x245b69,1.14,i%3!==1)
   for(let i=0;i<5;i++)crane(-1564-189*i,8591+i*13,1.64,0x5b6e78,1.19,true)
   for(let j=0;j<2;j++)for(let i=0;i<35;i++){
     const x=-2854+41*i
     for(let d=0;d<3;d++)B(x,5+j*1.5,8074+50*j+d*11-i*2.7,36,7+j*3,9,[0x46687a,brick,iron,0x844239,silver][(i+7*j+3*d)%5],.066)
   }
   for(let i=0;i<4;i++)B(-1664-i*99,8,8811+i*11,80,14,115,white,.11)
   flush('Port Jersey and Cape Liberty',-2070,8420,1170,5550)
   // South of the Cross Harbor float bridges the actual occupancy is
   // low, with the white tank farm, flat sheds and rail yard rather
   // than the high housing of Bayonne's inland spine.
   for(let j=0;j<3;j++)for(let i=0;i<5;i++){
     const x=-3150+i*73-j*19,z=9980+j*89+i*53
     for(let a=0;a<3;a++)B(x,13,z,42-a*.08,21-a*.063,42-a*.093,0xcec9be,a*PI/6)
     B(x,23.92,z,31,1.18,31,rock,.61)
   }
   for(let j=0;j<3;j++)for(let i=0;i<4;i++){
     const x=-2940+i*147,z=10491+j*133+i*26
     B(x,8.5,z,132,14.9,86,(i+j)%3?slate:rock,-.217)
     B(x,15.92,z,134,.81,89,(i+j)%2?silver:0xe1d8c7,-.217)
   }
   for(let j=0;j<7;j++){
     B(-3500+j*163,9,8942-j*20,143,17,82,0xb3b0a2,.129)
     B(-3500+j*163,18,8942-j*20,146,1.26,83,0x938a7a,.129)
   }
   flush('Bayonne · industrial district',-3060,9860,1310,5650)
   // WSP and MTA spans 4260 ft + 2 × 1215 ft. Tower footings scaled
   // from NYC OTI imagery. A slender distant signature, no collision deck.
   {
     const {box,bar}=frame(3819,12897,.971)
     const roadway=x=>76-16*(x/1020)**2
     const cable=x=>x<=649?83+128*(x/649)**2:64+147*((1020-x)/371)**1.36
     for(let sign of [-1,1]){
       const a=649*sign
       box(a,6,0,37,14,67,slate)
       for(let side of [-22,22])box(a,111,side,12,203,8,0x788587)
       for(let h of [32,61,189,209])box(a,h,0,11.5,8,44,0x738997)
       box(1020*sign,31,0,88,63,64,rock)
       bar(1020*sign,60,0,1470*sign,18,12,slate)
       for(let n=0;n<3;n++)box((1110+n*120)*sign,25-n*5,0,13,52-n*10,27,rock)
       for(let i=0;i<21;i++){
         const u=i<14?i*649/14:649+(i-14)*371/7,v=i<14?(i+1)*649/14:649+(i-13)*371/7
         for(let side of [-16,16]){
           bar(u*sign,cable(u),side,v*sign,cable(v),2.91,slate)
           bar(u*sign,roadway(u),side,v*sign,roadway(v),9.27,slate)
         }
         const H=cable(u)-roadway(u)
         if(i)box(u*sign,roadway(u)+H*.5,0,1.97,H,1.97,iron)
       }
     }
   }
   flush('Narrows',3819,12897,1580,5950)
   // St George · orient u across the terminal and v inland. DOT
   // Whitehall's simulated double-ender lies on u=0, v=-88.
   // The real gate 3 axis is ~12m west of this arrival line. Widen its
   // mouth and taper both wings outboard to accommodate both approaches.
   // BIN 5141706, DCP dry perimeter and OTI 2024 orthos. The glazed hall
   // uses the 40 ft curtain wall described by NYC DOT. Slip fittings
   // are proportion studies, not a reconstruction of working machinery.
   {
     const az=-.55653565
     const quay=frame(-315.7062+88*sin(az),10476.755+88*cos(az),az)
     const {box,bar}=quay
     const canopy=0xd4d6ca,metal=0x787e7b,wet=0x242823,grey=0x94938a,
       glass=0x34586b,shade=0x20353e,beam=0x989587,wood=0x644939,signal=0xe4a741
     function island(u,v,tilt=0){
       const [x,z]=quay.point(u,v)
       return frame(x,z,az+tilt)
     }
     // Concourse, bus aprons and diagonal public promenade
     box(-16,2.32,53,174,5.85,59,slate)
     box(-26,8.73,65,167,7.34,47,brick)
     box(-6,10.93,48,133,12.37,38,glass)
     box(-6,17.47,48,137,1.11,41,canopy)
     box(-6,18.21,47,125,.45,34,metal)
     for(let i=0;i<4;i++)box(-6,18.49,33+i*8,123,.53,4.65,0x36454d)
     // Rail platform fan and covered bus lanes
     const street=island(-108,62,.46)
     street.box(24,3.52,68,143,7.9,133,rock)
     for(let i=-2;i<=3;i++){
       street.box(18*i+18,8.92,64,13.72,2.16,131,shade)
       street.box(18*i+18,10.63,64,13.96,1.48,132,grey)
       street.box(18*i+18,11.82,67,5.87,1.26,123,metal)
     }
     for(let sign of [-1,1]){
       const arm=island(sign*71,34,-sign*.26)
       arm.box(0,6.12,0,64,11.52,14,brick)
       arm.box(0,13.4,0,65,3.49,13.82,shade)
       arm.box(0,15.35,0,66,1,17,canopy)
     }
     const slips=[[-101,36,.58],[-51,3,.288],[0,-11,0],[45,-14,-.076],[89,-5,-.244]]
     // The overhanging, open-grid fascia, deep brick jambs and suspended
     // passageways are patterned on Jim Henderson's view from the JFK.
     // commons.wikimedia.org/wiki/File:St_George_slip_2_from_JFK_boat_jeh.jpg
     const brickwork=0xb57966,lintel=0x9e9c93,weathered=0xaba191,dipped=0x544533
     for(const [u,v,a] of slips){
       const {box}=island(u,v,a)
       box(0,7.82,26.17,24.2,16.45,15,0x191c1e)
       box(0,2.18,7.21,18.33,.99,16.55,wood)
       box(0,16.07,11.95,24.42,1.16,24.82,grey)
       box(0,13.84,.59,15.61,3.02,.92,lintel)
       box(0,17.85,9.41,21.04,.53,23.22,0x787d7c)
       box(0,17.68,-1.65,22.25,.68,10.74,metal,0)
       box(0,18.11,-1.43,22.57,.41,11.28,canopy)
       for(let s of [-1,1]){
         box(s*10.37,7.67,11.28,5.14,17.43,22.57,brickwork)
         box(s*10.53,16.57,11.23,4.92,.39,22.64,grey)
         box(s*7.58,6.99,9.84,.53,14.91,18.69,iron)
         box(s*11.43,1.44,.41,3.51,5,4.38,wet)
         box(s*4.69,10.21,8.12,3.94,.74,15.34,shade)
         box(s*4.69,11.22,9.96,4.12,1.52,14.45,iron)
       }
     }
     // Independent timber fender clusters, with the longest central
     // entrance flared clear of the simulated 96 × 21.5 m vessel.
     const fingers=[[-117,39,-176,9],[-80,21,-112,-29],[-24,2,-38,-95],[23,0,29,-95],[68,2,88,-90],[107,12,141,-72]]
     function wing([u,v,U,V],fine){
       const d=hypot(u-U,v-V),angle=atan2(u-U,v-V),m=island(u,v,angle)
       const b=m.box
       if(!fine){
         b(0,1.97,-d*.5,5.72,6.82,d,weathered)
         b(0,.36,-d*.5,6.08,2.19,d+.17,wet)
         b(0,5.42,-d*.5,5.12,.33,d+.85,grey)
         b(0,2.62,1.19-d,6.93,7.21,5.68,iron)
         return
       }
       const n=Math.round(d/(k.eco?4.32:2.9))
       for(let s of [-1,1]){
         for(let i=0;i<=n;i++){
           const t=i/n,post=5.61+.29*Math.cos(i*4.314)
           b(2.84*s,post*.5-.41,-d*t,.69,post+.81,1.07,weathered)
           b(3*s,.29,-d*t,.73,2.19,1.18,dipped)
         }
         b(2.86*s,4.98,-d*.5,.28,.35,d+1.4,wood)
         b(2.99*s,2.09,-d*.5,.38,.29,d+1.7,0x463426)
       }
       for(let t of [.05,.94]){
         b(0,5.83,-d*t,5.7,1.33,.51,signal)
         b(0,7.17,-d*t,.26,4.62,.25,metal)
         b(0,9.66,-d*t,.69,.71,.68,red)
       }
     }
     for(const f of fingers)wing(f,false)
     // Separated NYC Ferry landing north of the DOT slips
     const cat=frame(-624,10469,-.239)
     cat.box(0,1.14,0,15.7,3.37,53,slate)
     cat.box(0,5.74,5,18,.69,24.5,white)
     for(let x of [-7,7])for(let z of [-6,5,16])cat.box(x,3.57,z,.53,6,.53,silver)
     for(let x of [-9,9])for(let z of [-20,20])cat.box(x,2.75,z,1.42,7,1.49,iron)
     cat.box(0,2.21,63,9,.94,83,slate)
     for(let s of [-1,1])cat.box(s*4.46,3.28,63,.31,1.39,82,silver)
     for(let [x,z,a,d] of [[-222,10706,-.825,152],[-179,10753,-.84,217],[-112,10829,-.88,192]]){
       const shed=frame(x,z,a)
       shed.box(0,1.48,0,14,4.27,d,slate)
       shed.box(0,4.93,4,10.9,3.96,d-27,grey)
       shed.box(0,7.2,4,11.42,.86,d-25,canopy)
     }
     // Empire Outlets and the Richmond County ballpark light towers
     for(let [x,z,h,w,d,a] of [[-592,10664,14,129,64,66],[-648,10683,14,143,26,-114],[-609,10761,24,75,84,-97],[-527,10775,14,72,52,-94],[-508,10672,22,118,62,82],[-568,10603,11,112,19,-178]]){
       const t=frame(x,z,a*PI/180)
       t.box(0,h/2,0,w,h,d,brick)
       t.box(0,h-.74,0,w+1,1.78,d+1.1,canopy)
       for(let i=6;i<h-2;i+=4.11)t.box(0,i,0,w+.24,2.31,d+.34,glass)
     }
     const yards=frame(-996,10603,.087)
     yards.box(0,11,0,251,20,83,0xb9b7ac)
     yards.box(0,21.27,0,248,.58,80,0x90968b)
     for(let n=0;n<8;n++){
       yards.box(-110+31*n,22.54,-14,13,2.32,17,rock)
       yards.box(-111+31*n,14,-41.73,26.9,5,.62,glass)
       yards.box(-111+31*n,7.3,-41.81,26.8,5,.75,shade)
     }
     const ball=frame(-744,10664,-.49)
     ball.box(0,5,0,123,9,96,0x687947)
     ball.box(0,8.38,24,114,3.06,42,0xa5896c)
     for(let i=-4;i<=4;i++){
       const a=i*.37
       B(-744+68*sin(a-.91),10.58,10664+66*cos(a-.91),28,11,19,0x71797b,a-.91)
       B(-744+60*sin(a-.91),14.64,10664+58*cos(a-.91),24,3.81,11,0x3c5a6b,a-.91)
     }
     for(let j=0;j<4;j++){
       const a=j*1.01
       B(-744+83*sin(a-.94),19,10664+72*cos(a-.94),1.33,37,1.3,grey)
       B(-744+83*sin(a-.94),37,10664+72*cos(a-.94),13,6,.95,white,a)
     }
     for(let j=0;j<5;j++){
       const x=-1111+57*j,z=10550+j*5
       B(x,15,z,2.27,29,2.41,metal)
       B(x,29,z,15,7.2,1.24,iron)
     }
     flush('St George · terminal, wings and platforms',-486,10616,812,5990)
     // Shaded bays and upper-level gangways; maintain an open entrance
     // recess so the gates stay legible even at water level.
     for(let j=-21;j<=21;j++)box(-6+j*3,11,28.84,.214,11.77,.68,silver)
     for(let y of [7.32,10.44,13.56,16.7])box(-6,y,28.73,132.5,.17,.67,canopy)
     for(let i=-5;i<=5;i++){
       box(11.81*i,12.8,27.78,.36,7.8,.48,metal)
       bar(11.81*i,13.9,27.81,11.81*i+3.45,16.86,.41,silver)
       bar(11.81*i,13.9,27.81,11.81*i-3.45,16.86,.41,silver)
     }
     for(let [i,[u,v,a]] of slips.entries()){
       const {box}=island(u,v,a)
       const full=i===2||!k.eco
       for(let j=-4;j<=4;j++){
         box(j*2.58,17.12,-2.14,.17,.51,10.72,canopy)
         box(j*1.66,8.58,17.91,.19,7.05,.34,metal)
         if(full)box(j*1.59,13.84,.058,.083,3.09,.12,metal)
       }
       for(let j=0;j<4;j++)box(0,17.32,-7.42+2.23*j,22.46,.23,.23,canopy)
       box(0,17.82,-7.39,22.65,.79,.24,grey)
       box(0,17.97,-7.58,22.78,.24,.23,white)
       box(0,14.71,1.85,15.2,2.27,.65,iron)
       box(0,5.43,16.82,15.16,.37,1.78,0x101a1f)
       box(0,4.39,17.76,4.28,2.07,.77,glass)
       box(0,8.17,16.72,4.33,2.05,1.12,glass)
       box(0,2.11,-1.26,17.31,1.45,.71,wet)
       for(let j=-9;j<=9&&full;j++){
         box(.89*j,2.32,-1.72,.81,1.19,.25,0x866146)
         if(!(j%3))box(.89*j,2.74,-1.97,.18,.21,.31,signal)
       }
       for(let s of [-1,1]){
         box(s*10.36,7.47,0,4.83,16.18,.12,brickwork)
         box(s*11.76,15.4,-.41,.48,.26,.81,0x585752)
         box(s*11.76,15.43,-.9,.43,.23,.18,cream)
         box(s*4.69,9.93,.32,3.77,.32,.51,silver)
         box(s*6.19,11.83,.39,.21,3.97,.23,metal)
         box(s*3.09,11.83,.39,.21,3.97,.23,metal)
         box(s*7.35,6.28,.84,.21,11.83,.32,silver)
         box(s*7.16,4.71,9.32,.21,5.27,.32,signal)
         box(s*7.78,6.87,.03,.26,.89,.27,i===2?0x8ce266:red)
         box(s*8.22,6.76,.14,.32,4.56,.44,metal)
         for(let j=0;j<5;j++)box(s*(9.32+j*.71),2.11,-1.94,.63,5.21,1.15,weathered)
         if(!full)continue
         for(let j=0;j<4;j++){
           box(s*6.78,11.72,3+j*3.09,.22,.146,.43,white)
           box(s*3.4,9.76,3+j*3.09,.22,.146,.43,white)
           box(s*6.78,5.21,5+j*3.09,.22,.146,.43,white)
           box(s*7.22,6.75,2.43+j*3.61,.28,10.14,.42,charcoal)
         }
       }
     }
     for(const f of fingers)wing(f,true)
     flush('St George · fenders, signal lights and slip gates',-388,10528,235,1090)
   }
 }
 banks()

 // Reinforce only already-dry cells. The relief samples use the same
 // 142 m lattice as sources/horizon.cjs. Barycentric interpolation
 // means foliage does not hover over the inclined Palisades.
 const rows=new Int16Array(104*211)
 for(let i=0;i<land.length;i+=4)if(land[i+3]===2)
   rows[(land[i]/142+56)*211+land[i+2]/142+157]=land[i+1]
 function soil(x,z){
   const a=x/142,b=z/142,i=Math.floor(a),j=Math.floor(b),u=a-i,v=b-j,n=(i+56)*211+j+157
   return Math.max(1,rows[n]*(1-Math.max(u,v))+rows[n+212]*Math.min(u,v)+
     (u>v?(u-v)*rows[n+211]:(v-u)*rows[n+1]))
 }
 function tuft(x,z,w,h){
   // Municipal seam by Edgewater and the northward bend below
   // Alpine leave the relief triangulation just above open water.
   if(x< -4254&&x> -4275&&z> -7890&&z< -7857)return
   if(x> -5740&&z< -18600)return
   place(x,z,Math.max(1,soil(x,z)-.73),h,w,0,0,0,true)
 }
 function ridge(){
   const stride=k.eco?37:22
   for(let i=0;i<trees.length;i+=5){
     const x=trees[i],z=trees[i+1],w=trees[i+3]
     if(x< -3430&&z< -2650&&w>=46){
       // Smaller crowns in the gaps of the former terrace-wide sprites.
       if(k.eco&&i%2)continue
       for(let j=0;j<(k.eco?1:2);j++){
         const a=x-9-rnd()*42,b=z+(rnd()-.5)*42
         if(soil(a,b)>1.4)tuft(a,b,18+rnd()*27,8+rnd()*16)
       }
     }
   }
   // Broken woodland along the crest and above the cut through Fort Lee.
   for(let j=-20800;j< -4400;j+=stride){
     const z=j+6*rnd()
     if(z> -14610&&z< -14470)continue
     let x=Math.round(-4020+Math.min(0,z+7200)*.142)
     while(x> -6850&&soil(x,z)<16)x-=48
     if(x<= -6850)continue
     const n=z< -14800?7:3
     for(let i=0;i<n;i++){
       const a=x-45*i-rnd()*39,b=z+rnd()*31
       if(soil(a,b)>8&&rnd()<.74)tuft(a,b,27+rnd()*32,11+rnd()*16)
     }
   }
   // Green buffer along the Brooklyn Heights Promenade and BQE.
   for(let i=0;i<58;i++){
     const z=1816+i*13.45,x=1650+(z-1816)*.137
     if(z>2286&&z<2360)continue
     tuft(x+20+rnd()*9,z,13+rnd()*14,8+rnd()*11)
     if(!k.eco)tuft(x+47+rnd()*15,z+3,16+rnd()*17,12+rnd()*9)
   }
 }
 ridge()
 // Bankside on either side of the Third Avenue Bridge. The survey
 // supplies one wide envelope per pedestal. Reduce into individual
 // windowed shafts above a podium with the original footprint.
 function bankside(x,z,g,h,w,d,a){
   const theta=a*Math.PI/180,c=Math.cos(theta),s=Math.sin(theta)
   const profile=(u,v,y,H,W,D,t)=>place(x+u*c+v*s,z-u*s+v*c,y,H,W,D,a,t)
   profile(0,0,0,17,w,d,1)
   const span=w*.266
   for(const sign of [-1,1]){
     const u=span*sign,v=(sign<0?.091:-.076)*d
     const height=g+h-(sign<0?10:7)
     profile(u,v,16,height-16,w*.382,d*.68,5)
     profile(u,v,height,4,w*.315,d*.516,3)
     profile(u,v,height+4,3,w*.19,d*.286,7)
     if(!k.eco)for(const side of [-1,1]){
       profile(u+side*w*.174,v,16,height-15,2.4,d*.717,2)
       profile(u,v+side*d*.344,40,1.31,w*.368,1.25,2)
     }
   }
 }
 // In the borough source the finger piers are small Manhattan islands.
 // Reuse their original relief and shoreline. Leave the public paths,
 // Pier 2 court fixtures and Pier 6 beach volleyball decks clear.
 function bridgePark(){
   const h=k.height
   if(!h?.polygon)return
   const xyz=[],style=[],ix=[]
   function triangle(a,b,c){
     const cross=(xyz[3*b]-xyz[3*a])*(xyz[3*c+2]-xyz[3*a+2])-(xyz[3*c]-xyz[3*a])*(xyz[3*b+2]-xyz[3*a+2])
     if(Math.abs(cross)>.002)ix.push(a,b,c)
   }
   function pier(x,z,yaw){
     const c=Math.cos(yaw),s=Math.sin(yaw)
     const xy=(a,b)=>[x+c*a+s*b,z-s*a+c*b]
     const lawn=(u,v,w,d,label=0)=>{
       const p=[xy(u-w/2,v-d/2),xy(u-w/2,v+d/2),xy(u+w/2,v+d/2),xy(u+w/2,v-d/2)]
       h.polygon(p,points=>{
         const i=xyz.length/3
         for(const [a,b] of points){
           xyz.push(a,h(a,b)+.121,b)
           style.push((a-x)*c-(b-z)*s-u,(a-x)*s+(b-z)*c-v,label)
         }
         for(let n=2;n<points.length;n++)triangle(i,i+n-1,i+n)
       })
     }
     function plant(u,v,j){
       const [a,b]=xy(u,v)
       const w=8.8+5.41*rnd(),height=7.92+4.53*rnd()
       if(k.eco&&j%2) return
       place(a,b,h(a,b),height,w,1,0,0,true)
     }
     return {xy,lawn,plant}
   }
   // Pier 1 runs nearly along the Z axis in this frame. The two large lawns
   // leave the broad path between them open to the ferry landing.
   const a=pier(1562,1698,.036)
   a.lawn(3,61,95,96);a.lawn(6,-56,82,108)
   for(let i=0;i<20;i++){
     const z=i*11.22-106
     a.plant(-35-6*Math.cos(z*.054)+4*rnd(),z,i)
     a.plant(40+6*rnd(),z+4,i+1)
     if(i%3!==0)a.plant(-26-8*rnd(),z+3,i+2)
   }
   for(let i=-3;i<=3;i++)a.plant(i*9,-5+3*rnd(),i)
   // Pier 2 canopy. The masonry courts, rims and lines are in CityAmenities.
   const b=pier(1555.9,2053.04,.13936)
   function quad(a,b,c,d,label){
     const i=xyz.length/3
     for(let [u,y,v] of [a,b,c,d]){
       const [x,z]=bxy(u,v)
       xyz.push(x,y,z);style.push(u,v,label)
     }
     ix.push(i,i+1,i+2,i,i+2,i+3)
   }
   const bxy=b.xy
   for(let j=-2;j<=2;j++){
     let u=j*23.98
     for(let s of [-1,1]){
       quad([u,14.5,-19],[u+11.934*s,12.85,-19],[u+11.934*s,12.85,19],[u,14.5,19],2)
     }
   }
   for(let j=-2.5;j<3;j++)for(let v of [-18,18]){
     let u=j*23.98
     quad([u-.31,1,v],[u+.31,1,v],[u+.31,12.96,v],[u-.31,12.96,v],3)
     quad([u,1,v-.36],[u,1,v+.36],[u,12.94,v+.36],[u,12.94,v-.36],3)
   }
   for(let s of [-1,1])for(let i=-4;i<6;i++)b.plant(i*11.8,33*s+2*rnd(),i)
   // Pier 3 central lawn and densely planted margins.
   const c=pier(1594,2232,.147)
   c.lawn(-5,-1,168,85)
   for(let i=-7;i<=7;i++)for(let s of [-1,1]){
     c.plant(i*11.31,s*(35+5*rnd()),i)
     c.plant(i*10.42+3,s*(24+8*rnd()),i+1)
   }
   for(let j=-3;j<4;j++)c.plant(68+rnd()*9,j*8.92,j)
   // Three short-side fields on Pier 5.
   const d=pier(1637,2612,.139)
   for(let i=-1;i<=1;i++)d.lawn(i*55,0,54.63,91,1)
   // Pier 6 lawns facing the harbor. Preserve the courts at u>35.
   const e=pier(1669,2809,.139)
   e.lawn(-36,2,112,84)
   for(let j=-6;j<4;j++)for(let s of [-1,1])e.plant(j*10.07-24,s*(35+6*rnd()),j)
   for(let j=-4;j<4;j++)e.plant(11+4*rnd(),j*8,j)
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
   g.setAttribute('local',new T.Float32BufferAttribute(style,3))
   g.setIndex(ix);g.computeBoundingSphere()
   const mat=new T.ShaderMaterial({
     name:'Horizon · Brooklyn Bridge Park',side:T.DoubleSide,uniforms,defines:{TERRAIN_DEPTH:1},
     vertexShader:`
       #include <common>
       #include <logdepthbuf_pars_vertex>
       attribute vec3 local;
       varying vec3 detail,ray;
       void main(){
         detail=local;ray=position-cameraPosition;
         gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
         #include <logdepthbuf_vertex>
       }`,
     fragmentShader:`
       #include <common>
       #include <logdepthbuf_pars_fragment>
       uniform float uMist;
       uniform vec3 uAir;
       uniform sampler2D uGreen;
       varying vec3 detail,ray;
       ${airPath}
       void main(){
         #include <logdepthbuf_fragment>
         float n=texture2D(uGreen,(ray.xz+cameraPosition.xz)/447.).r;
         vec2 p=abs(detail.xy);
         vec3 tint=mix(vec3(.034,.093,.023),vec3(.118,.183,.052),n);
         if(detail.z>.5&&detail.z<1.5){
           vec2 delta=abs(p-vec2(23.1,40.5));
           float dist=min(min(max(delta.x,p.y-40.5),max(delta.y,p.x-23.1)),p.y);
           dist=min(dist,abs(length(p)-6.1));
           dist=min(dist,min(max(abs(p.x-12.),abs(p.y-35.)-5.5),max(abs(p.y-29.5),p.x-12.)));
           float width=max(.42,max(fwidth(p.x),fwidth(p.y)));
           tint=mix(vec3(.044,.107,.039),vec3(.048,.136,.052),.5+.5*cos(p.y*.68));
           tint+=vec3(.329)*max(0.,1.-dist/width)*.45/width;
         }else if(detail.z>1.5){
           tint=detail.z>2.5?vec3(.068,.076,.081):mix(vec3(.147,.225,.269),vec3(.58,.561,.517),step(.21,fract(detail.x/23.98)));
         }
         gl_FragColor=vec4(tint*uLight,1.);
         ${airMix}
       }`
   })
   materials.push(mat)
   add(g,mat,'Horizon · Brooklyn Bridge Park')
   profiles.push({mesh:root.children.at(-1),ends:[ix.length,ix.length,ix.length]})
 }
 bridgePark()
 // Lower Queens industrial roofs omitted by the 35-foot main survey.
 const low=k.survey?.city?.horizonLow||[]
 for(let i=0;i+5<low.length;i+=6){
   const x=low[i],z=low[i+1],w=low[i+2],d=low[i+3],a=low[i+4],h=low[i+5]
   if(k.eco&&w*d<236)continue
   place(x,z,0,h,w,d,a,[2,3,1,0][(i/6)&3])
   cast(x,z,h)
   if(w*d>738&&!k.eco)place(x,z,h,h>17?3:2,w*.413,d*.481,a,3)
 }
 for(let i=0;i<buildings.length;i+=9){
  const id=i/9
  let x=buildings[i],z=buildings[i+1]
  if(hidden&&(hidden.lots[id>>3]&(1<<(id&7)))&&!(x===1651&&z===1718&&!hidden.furman))continue
  if(x===1838&&z===1419&&window.BrooklynApproach?.dockStreet)continue
  const g=buildings[i+2],h=buildings[i+3]
  // Align simplified Kappock Street massing behind the footway.
  if(x===-3587&&z===-18504&&window.Landmarks?.henryHudson){x-=7;z-=2}
  // Retain the low Brooklyn slab, but align its northwest curb with
  // the bridge exit. Its rotated corner used to cover two westbound
  // lanes. The adjusted corner is 2.2 m outside the steel fascia.
  if(x===2027&&z===1484&&window.Landmarks?.brooklyn){x+=3;z-=10}
  const w=buildings[i+4],d=buildings[i+5],a=buildings[i+6],paint=buildings[i+7],c=buildings[i+8]
  // One projected hilltop mass straddles the north arch and approach.
  if(x===-3631&&z===-18301&&window.Landmarks?.henryHudson)continue
  cast(x,z,h+g)
  if(k.eco&&h<17&&i%2)continue
  const band=(base,top,m,mat=paint,dx=0,dz=0)=>{
    // Run the foundation through the relief mesh so steep shoreline lots
    // stay seated. Overlap tiers by one metre for watertight rounding.
    const lo=base?g+Math.round(h*base)-1:0,hi=g+Math.round(h*top)
    if(hi<=lo)return
    place(x+dx,z+dz,lo,hi-lo,w*m,d*m,a,mat)
  }
  if((x===-56&&z===-11162)||(x===-204&&z===-11212))bankside(x,z,g,h,w,d,a)
  else if(c===3){band(0,.14,1);band(.14,.73,.66);band(.73,.91,.55);band(.91,.976,.46);band(.976,1,.35)}
  else if(c===4){band(0,.18,1.25);band(.18,.93,1);band(.93,.971,.83);band(.971,1,.56)}
  else if(c===5){for(let j=0;j<6;j++)band(j/6,(j+1)/6,1,paint,j%2?4:-4,j%3?2:-3)}
  else if(c===1){band(0,.25,1);band(.25,.96,.81);band(.96,1,.56,paint===5?4:paint)}
  else if(c===2&&!k.eco){band(0,.948,1);band(.948,1,.46,3)}
  else band(0,1,1)
 }
 for(let i=0;i<trees.length;i+=5){
  const id=i/5
  if(hidden&&(hidden.plants[id>>3]&(1<<(id&7))))continue
  if(Math.abs(trees[i]-1616)<56&&Math.abs(trees[i+1]+4308)<53)continue
  if(k.eco&&i%3===0)continue
  place(trees[i],trees[i+1],trees[i+2],trees[i+4],trees[i+3],0,0,0,true)
 }
 portDistricts()
 for(const {i,j,tree,p} of cells.values()){
  const g=new T.InstancedBufferGeometry(),base=tree?card:box
  const interleaved=new T.InstancedInterleavedBuffer(new Int16Array(p),8)
  const attr=(n,offset)=>g.setAttribute(n,new T.InterleavedBufferAttribute(interleaved,4,offset))
  g.setIndex(base.index)
  for(const id of ['position','normal','uv'])g.setAttribute(id,base.attributes[id])
  attr('origin',0);attr('profile',4);g.instanceCount=p.length/8
  g.boundingSphere=new T.Sphere(new T.Vector3((i+.5)*span,143,(j+.5)*span),span*.708+158)
  add(g,tree?leaf:wall,'Horizon · '+(tree?'grove':'buildings')+' '+i+'/'+j)
  if(j>=2){
    let south=Infinity
    for(let i=2;i<p.length;i+=8)south=Math.min(south,p[i])
    profiles.push({mesh:root.children.at(-1),south})
  }
 }
 cells.clear()
 scene.add(root)
 let disposed=false
 function update(){
  if(disposed)return
  const sun=k.sun
  if(sun?.target)uniforms.uSun.value.subVectors(sun.position,sun.target.position).normalize()
  const sky=k.daylight,light=uniforms.uLight.value
  if(sky?.skyLight&&sun?.color){
    light.copy(sky.skyLight).multiplyScalar(.56)
    light.r+=sun.color.r*sky.direct*.56
    light.g+=sun.color.g*sky.direct*.56
    light.b+=sun.color.b*sky.direct*.56
  }else light.setScalar(Math.max(.14,Math.min(1.12,(sun?.intensity??3.05)/3.05)))
  const airColor=sky?.fog||scene.fog?.color
  if(airColor)uniforms.uAir.value.copy(airColor)
  uniforms.uMist.value=scene.fog?.density??.00045
  const air=k.atmosphere
  uniforms.uWeatherVeil.value=T.MathUtils.smoothstep(Math.max(air?.rain||0,air?.haze||0),.063,.673)
   const eye=k.eye||k.camera?.position
   if(eye)for(const {mesh,ends,range,south} of profiles){
     const {center,radius}=mesh.geometry.boundingSphere
     const d=Math.hypot(eye.x-center.x,eye.z-center.z)-radius
     if(south){
       // At street level outside the bay the mist attenuates the
       // southern extensions completely. Skip their draw submissions.
       const radius=eye.y<110&&eye.z<2450?4150:6550
       mesh.visible=eye.z>south-radius&&d<radius
       continue
     }
     if(range){
       const limit=eye.z<2380&&eye.y<110?3750:range
       mesh.visible=d<Math.min(limit,range)
       continue
     }
     const limit=k.eco?1960:3180
     const rank=d>6450?-1:d>limit+1480?0:d>limit?1:2
     const n=rank<0?0:ends[rank]
     mesh.geometry.setDrawRange(0,n)
     mesh.visible=n>0
   }
 }
 function dispose(){
  if(disposed)return
  disposed=true;root.removeFromParent()
  for(const g of geos)g.dispose()
  green.dispose();coverage.dispose()
  for(const m of materials)m.dispose()
   root.clear();geos.length=materials.length=profiles.length=0
 }
 update()
 return {update,dispose,get visible(){return root.visible},set visible(v){root.visible=!!v}}
}
